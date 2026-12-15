// 구글 시트 연결 자동 설정: npm run setup:google
//
// 하는 일
// 1. gcloud 설치 확인 (없으면 설치 방법 안내)
// 2. 구글 로그인 (브라우저에서 직접 로그인)
// 3. 클라우드 프로젝트 생성 → Sheets API 켜기 → 서비스 계정 생성 → 키 발급
// 4. .env에 값 저장 → 시트 공유 안내 → 연결 확인
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'

const isWindows = process.platform === 'win32'
const ENV_FILE = '.env'
const SERVICE_ACCOUNT_NAME = 'lucademy-sheets'

const rl = createInterface({ input: process.stdin, output: process.stdout })
const lines = rl[Symbol.asyncIterator]()
/** 질문하고 한 줄 입력받기. 입력이 끝나면(EOF) 중단한다. */
async function ask(q: string): Promise<string> {
  process.stdout.write(q)
  const { value, done } = await lines.next()
  if (done) fail('입력이 끝나서 중단합니다.')
  return String(value).trim()
}

function step(n: number, title: string) {
  console.log(`\n[${n}/5] ${title}`)
}

function fail(message: string): never {
  console.error(`\n✖ ${message}`)
  rl.close()
  process.exit(1)
}

/** gcloud 명령 실행. interactive면 화면 입출력을 그대로 연결한다(로그인 등). */
function gcloud(args: string[], opts: { interactive?: boolean } = {}) {
  const result = spawnSync('gcloud', args, {
    shell: isWindows, // 윈도우에서는 gcloud.cmd를 찾기 위해 필요 (그래서 인자에 공백을 넣지 않는다)
    encoding: 'utf8',
    stdio: opts.interactive ? 'inherit' : 'pipe',
  })
  return {
    ok: result.status === 0,
    out: (result.stdout ?? '').trim(),
    err: (result.stderr ?? '').trim(),
  }
}

// ───────────────────────── 1. gcloud 확인
function checkGcloud() {
  step(1, 'gcloud 설치 확인')
  const r = gcloud(['--version'])
  if (r.ok) {
    console.log(`✔ ${r.out.split('\n')[0]}`)
    return
  }

  console.error(`
⚠ gcloud(Google Cloud CLI)가 설치되어 있지 않습니다. 아래 방법 중 하나로 설치한 뒤
  컴퓨를 재시작 하시고 다시 실행해주세요: npm run setup:google

■ Mac
  · Homebrew가 있다면:
      brew install --cask gcloud-cli
  · Homebrew가 없다면 (공식 설치 스크립트):
      curl https://sdk.cloud.google.com | bash
      → 질문에는 모두 엔터(기본값). 끝나면 터미널을 새로 연다.

■ Windows
  · winget이 있다면 (Windows 10/11 기본 포함):
      winget install --id Google.CloudSDK
  · 또는 설치 파일을 받아 실행:
      https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe
  → 설치 후 PowerShell/명령 프롬프트를 새로 연다.

■ 자세한 안내: https://cloud.google.com/sdk/docs/install
`)
  rl.close()
  process.exit(1)
}

// ───────────────────────── 2. 로그인
function ensureLogin(): string {
  step(2, '구글 로그인')
  const current = () => gcloud(['auth', 'list', '--filter=status:ACTIVE', '--format=value(account)']).out
  let account = current()
  if (!account) {
    console.log('브라우저가 열리면 구글 계정으로 로그인하세요.')
    if (!gcloud(['auth', 'login'], { interactive: true }).ok) fail('로그인에 실패했습니다.')
    account = current()
  }
  if (!account) fail('로그인된 계정을 찾을 수 없습니다.')
  console.log(`✔ ${account}`)
  return account
}

// ───────────────────────── 3. 프로젝트 · API · 서비스 계정 · 키
async function chooseProject(): Promise<string> {
  step(3, '클라우드 프로젝트 준비')
  const input = await ask('기존 프로젝트 ID를 쓰려면 입력하세요. (빈칸으로 두면 프로젝트를 새로 만듭니다.) > ')
  if (input) {
    if (!gcloud(['projects', 'describe', input]).ok) fail(`프로젝트 "${input}"을(를) 찾을 수 없거나 권한이 없습니다.`)
    console.log(`✔ 기존 프로젝트 사용: ${input}`)
    return input
  }

  const projectId = `lucademy-${Math.random().toString(36).slice(2, 8)}`
  console.log(`새 프로젝트 만드는 중: ${projectId}`)
  const r = gcloud(['projects', 'create', projectId, '--name=Lucademy'])
  if (!r.ok) {
    if (/terms of service/i.test(r.err)) {
      fail('구글 클라우드 이용약관 동의가 필요합니다. https://console.cloud.google.com 에 한 번 접속해 약관에 동의한 뒤 다시 실행하세요.')
    }
    fail(`프로젝트 생성 실패:\n${r.err}`)
  }
  console.log(`✔ 프로젝트 생성: ${projectId}`)
  return projectId
}

function enableSheetsApi(projectId: string) {
  console.log('Sheets API 켜는 중...')
  const r = gcloud(['services', 'enable', 'sheets.googleapis.com', `--project=${projectId}`])
  if (!r.ok) fail(`Sheets API 사용 설정 실패:\n${r.err}`)
  console.log('✔ Sheets API 사용 설정')
}

function ensureServiceAccount(projectId: string): string {
  const email = `${SERVICE_ACCOUNT_NAME}@${projectId}.iam.gserviceaccount.com`
  if (gcloud(['iam', 'service-accounts', 'describe', email, `--project=${projectId}`]).ok) {
    console.log(`✔ 서비스 계정 있음: ${email}`)
    return email
  }
  const r = gcloud([
    'iam', 'service-accounts', 'create', SERVICE_ACCOUNT_NAME,
    '--display-name=Lucademy-Sheets', `--project=${projectId}`,
  ])
  if (!r.ok) fail(`서비스 계정 생성 실패:\n${r.err}`)
  console.log(`✔ 서비스 계정 생성: ${email}`)
  return email
}

function createKey(projectId: string, email: string): string {
  // 키 파일은 임시 폴더에 받았다가 .env에 옮긴 뒤 바로 지운다
  const dir = mkdtempSync(join(tmpdir(), 'lucademy-'))
  const keyFile = join(dir, 'key.json')
  try {
    const r = gcloud([
      'iam', 'service-accounts', 'keys', 'create', keyFile,
      `--iam-account=${email}`, `--project=${projectId}`,
    ])
    if (!r.ok) {
      if (/disableServiceAccountKeyCreation|constraints/i.test(r.err)) {
        fail('조직 보안 정책으로 키 발급이 막혀 있습니다. 개인 Gmail 계정으로 다시 시도하거나 관리자에게 문의하세요.')
      }
      fail(`키 발급 실패:\n${r.err}`)
    }
    const key = JSON.parse(readFileSync(keyFile, 'utf8')) as { private_key: string }
    console.log('✔ 키 발급')
    return key.private_key
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// ───────────────────────── 4. .env 저장
function saveEnv(values: Record<string, string>) {
  const envLines = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/) : []
  while (envLines.at(-1) === '') envLines.pop()
  for (const [key, value] of Object.entries(values)) {
    const line = `${key}=${value}`
    const i = envLines.findIndex((l) => l.startsWith(`${key}=`))
    if (i >= 0) envLines[i] = line
    else envLines.push(line)
  }
  writeFileSync(ENV_FILE, envLines.join('\n') + '\n')
}

function parseSheetId(input: string): string | null {
  const fromUrl = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)
  if (fromUrl) return fromUrl[1]
  return /^[a-zA-Z0-9_-]{20,}$/.test(input) ? input : null
}

// ───────────────────────── 5. 시트 공유 · 연결 확인
async function connectSheet(email: string) {
  step(5, '스프레드시트 연결')
  let sheetId: string | null = null
  while (!sheetId) {
    sheetId = parseSheetId(await ask('사용할 구글 스프레드시트 주소(URL)를 붙여넣으세요. > '))
    if (!sheetId) console.log('  주소 형식이 아닙니다. https://docs.google.com/spreadsheets/d/... 형태로 붙여넣어 주세요.')
  }
  saveEnv({ GOOGLE_SHEET_ID: sheetId })

  console.log(`
  시트 오른쪽 위 [공유] 버튼을 눌러 아래 이메일을 "편집자"로 추가하세요.

    ${email}
`)
  await ask('공유했으면 엔터를 누르세요. > ')

  // 방금 저장한 값으로 실제 연결 확인
  process.env.GOOGLE_SHEET_ID = sheetId
  try {
    const { setupSheets } = await import('../src/server/db/sheets.ts')
    await setupSheets()
    console.log('✔ 연결 성공! 시트에 courses / steps / tasks 탭이 준비되었습니다.')
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    if (/permission|403/i.test(msg)) {
      fail(`시트에 접근할 수 없습니다. ${email} 을(를) 편집자로 공유했는지 확인한 뒤 npm run try 로 다시 확인하세요.`)
    }
    fail(`연결 확인 실패: ${msg}`)
  }
}

// ───────────────────────── 실행
async function main() {
  console.log('Lucademy 구글 시트 설정을 시작합니다.')

  if (existsSync(ENV_FILE) && /^GOOGLE_PRIVATE_KEY=.+/m.test(readFileSync(ENV_FILE, 'utf8'))) {
    const again = await ask('.env에 이미 구글 설정이 있습니다. 새로 설정할까요? (y/N) > ')
    if (again.toLowerCase() !== 'y') {
      rl.close()
      return
    }
  }

  checkGcloud()
  ensureLogin()
  const projectId = await chooseProject()
  enableSheetsApi(projectId)

  step(4, '서비스 계정과 키 준비')
  const email = ensureServiceAccount(projectId)
  const privateKey = createKey(projectId, email)
  saveEnv({
    GOOGLE_SERVICE_ACCOUNT_EMAIL: email,
    GOOGLE_PRIVATE_KEY: JSON.stringify(privateKey), // 줄바꿈을 \n으로 저장
  })
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = email
  process.env.GOOGLE_PRIVATE_KEY = privateKey
  console.log('✔ .env에 저장 (이 파일은 git에 올라가지 않습니다)')

  await connectSheet(email)
  rl.close()
}

await main()
