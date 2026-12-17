// 구글 시트 연결 자동 설정: npm run setup:google
//
// 하는 일
// 1. gcloud 설치 확인 (없으면 설치 방법 안내)
// 2. 구글 로그인 (브라우저에서 직접 로그인)
// 3. 클라우드 프로젝트 생성 → Sheets API 켜기 → 서비스 계정 생성 → 키 발급
// 4. .env에 값 저장 → 시트 공유 안내 → 연결 확인 (시트에 courses / steps / tasks / notices / users 탭을 만든다)
// 5. 관리자 아이디·비밀번호를 물어 .env에 저장 (ADMIN_ID, ADMIN_PASSWORD)
//
// 구글 설정이 이미 있으면 그 단계는 건너뛰고, 시트 탭만 맞춘 뒤 관리자 계정 단계로 간다.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { color, commandText, log } from '../src/server/utils/terminal.ts'

const isWindows = process.platform === 'win32'
const ENV_FILE = '.env'
const SERVICE_ACCOUNT_NAME = 'lucademy-sheets'
const RETRY = 'npm run setup:google'

// 입력한 글자를 화면에 다시 찍는 일(에코)은 readline이 output으로 한다.
// output을 직접 만든 스트림으로 주고, 비밀번호를 받는 동안(muted)에는 에코를 버린다. 질문 글은 process.stdout에 바로 쓴다.
let muted = false
const screen = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk)
    else if (String(chunk).includes('\n')) process.stdout.write('\n') // 엔터만 줄바꿈으로 보여준다
    done()
  },
})
const rl = createInterface({ input: process.stdin, output: screen, terminal: process.stdin.isTTY ?? false })
const lines = rl[Symbol.asyncIterator]()
/** 질문하고 한 줄 입력받기. 입력이 끝나면(EOF) 중단한다. */
async function ask(q: string): Promise<string> {
  process.stdout.write(log.question(q))
  const { value, done } = await lines.next()
  if (done) fail('입력이 끝나서 중단했습니다.', { retry: RETRY })
  return String(value).trim()
}

/** 비밀번호처럼 화면에 보이면 안 되는 입력: 입력하는 동안 글자를 화면에 찍지 않는다. 앞뒤 공백도 그대로 받는다. */
async function askSecret(q: string): Promise<string> {
  process.stdout.write(log.question(q))
  muted = true
  const { value, done } = await lines.next()
  muted = false
  if (done) fail('입력이 끝나서 중단했습니다.', { retry: RETRY })
  return String(value)
}

const TOTAL_STEPS = 6
let currentStep = 0
function step(n: number, title: string) {
  currentStep = n
  log.step(n, TOTAL_STEPS, title)
}

/** 오류를 보여주고 멈춘다. 해결 방법과 다시 실행할 명령을 함께 보여준다. */
function fail(message: string, opts: { fixes?: string[]; retry?: string; detail?: string } = {}): never {
  log.error(message, opts)
  // 4단계까지 끝났으면 구글 설정은 .env에 남아 있다: 다시 실행해서 "새로 설정할까요?"에 엔터만 누르면 시트 연결부터 한다
  if (currentStep >= 5) console.error(color.dim('  다시 실행했을 때 "새로 설정할까요?"에 그냥 엔터를 누르면, 끝난 구글 설정은 건너뛰고 시트 연결부터 다시 합니다.\n'))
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
    log.ok(r.out.split('\n')[0])
    return
  }

  fail('gcloud(Google Cloud CLI)가 설치되어 있지 않습니다.', {
    fixes: [
      `Mac (Homebrew가 있으면)\n${commandText('brew install --cask gcloud-cli')}`,
      `Mac (Homebrew가 없으면, 질문에는 모두 엔터)\n${commandText('curl https://sdk.cloud.google.com | bash')}`,
      `Windows 10/11\n${commandText('winget install --id Google.CloudSDK')}`,
      '설치가 끝나면 터미널을 닫고 새로 연다 (설치한 명령을 찾게 하려고).',
      `자세한 안내: https://cloud.google.com/sdk/docs/install`,
    ],
    retry: RETRY,
  })
}

// ───────────────────────── 2. 로그인
function ensureLogin(): string {
  step(2, '구글 로그인')
  const current = () => gcloud(['auth', 'list', '--filter=status:ACTIVE', '--format=value(account)']).out
  let account = current()
  if (!account) {
    log.action(['곧 브라우저가 열립니다. 구글 계정으로 로그인하고 [허용]을 누르세요.', '로그인이 끝나면 이 터미널로 돌아옵니다.'])
    if (!gcloud(['auth', 'login'], { interactive: true }).ok) {
      fail('구글 로그인에 실패했습니다.', {
        fixes: ['브라우저에서 로그인과 [허용]까지 마쳤는지 확인한다.', `브라우저가 열리지 않으면 직접 로그인한다\n${commandText('gcloud auth login')}`],
        retry: RETRY,
      })
    }
    account = current()
  }
  if (!account) fail('로그인된 구글 계정을 찾을 수 없습니다.', { fixes: [commandText('gcloud auth login')], retry: RETRY })
  log.ok(`로그인: ${account}`)
  return account
}

// ───────────────────────── 3. 프로젝트 · API · 서비스 계정 · 키
async function chooseProject(): Promise<string> {
  step(3, '클라우드 프로젝트 준비')
  const input = await ask('쓸 클라우드 프로젝트 ID (빈칸으로 엔터를 누르면 새로 만듭니다)')
  if (input) {
    if (!gcloud(['projects', 'describe', input]).ok) {
      fail(`프로젝트 "${input}"을(를) 찾을 수 없거나 권한이 없습니다.`, {
        fixes: [`내 프로젝트 ID 목록을 확인한다\n${commandText('gcloud projects list')}`, '빈칸으로 엔터를 눌러 새 프로젝트를 만든다.'],
        retry: RETRY,
      })
    }
    log.ok(`기존 프로젝트 사용: ${input}`)
    return input
  }

  const projectId = `lucademy-${Math.random().toString(36).slice(2, 8)}`
  log.progress(`새 프로젝트 만드는 중: ${projectId}`)
  const r = gcloud(['projects', 'create', projectId, '--name=Lucademy'])
  if (!r.ok) {
    if (/terms of service/i.test(r.err)) {
      fail('구글 클라우드 이용약관 동의가 필요합니다.', {
        fixes: ['https://console.cloud.google.com 에 한 번 접속해 약관에 동의한다.'],
        retry: RETRY,
      })
    }
    fail('클라우드 프로젝트를 만들지 못했습니다.', {
      detail: r.err,
      fixes: ['프로젝트 수 한도에 걸렸다면, 이미 있는 프로젝트 ID를 입력해서 쓴다.', `내 프로젝트 목록\n${commandText('gcloud projects list')}`],
      retry: RETRY,
    })
  }
  log.ok(`프로젝트 생성: ${projectId}`)
  return projectId
}

function enableSheetsApi(projectId: string) {
  log.progress('Sheets API 켜는 중... (1분쯤 걸릴 수 있어요)')
  const r = gcloud(['services', 'enable', 'sheets.googleapis.com', `--project=${projectId}`])
  if (!r.ok) {
    fail('Sheets API를 켜지 못했습니다.', {
      detail: r.err,
      fixes: [
        '결제 계정이나 권한 문제라면, 이 프로젝트의 소유자 계정으로 로그인했는지 확인한다.',
        `https://console.cloud.google.com/apis/library/sheets.googleapis.com?project=${projectId} 에서 [사용]을 누른다.`,
      ],
      retry: RETRY,
    })
  }
  log.ok('Sheets API 사용 설정')
}

function ensureServiceAccount(projectId: string): string {
  const email = `${SERVICE_ACCOUNT_NAME}@${projectId}.iam.gserviceaccount.com`
  if (gcloud(['iam', 'service-accounts', 'describe', email, `--project=${projectId}`]).ok) {
    log.ok(`서비스 계정 있음: ${email}`)
    return email
  }
  const r = gcloud([
    'iam', 'service-accounts', 'create', SERVICE_ACCOUNT_NAME,
    '--display-name=Lucademy-Sheets', `--project=${projectId}`,
  ])
  if (!r.ok) fail('서비스 계정을 만들지 못했습니다.', { detail: r.err, fixes: ['이 프로젝트에서 서비스 계정을 만들 권한(소유자 또는 편집자)이 있는지 확인한다.'], retry: RETRY })
  log.ok(`서비스 계정 생성: ${email}`)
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
        fail('회사(조직) 보안 정책 때문에 서비스 계정 키를 받을 수 없습니다.', {
          fixes: [`개인 Gmail 계정으로 바꿔 로그인한 뒤 다시 실행한다\n${commandText('gcloud auth login')}`, '또는 조직의 구글 클라우드 관리자에게 키 발급 허용을 요청한다.'],
          retry: RETRY,
        })
      }
      fail('서비스 계정 키를 받지 못했습니다.', { detail: r.err, retry: RETRY })
    }
    const key = JSON.parse(readFileSync(keyFile, 'utf8')) as { private_key: string }
    log.ok('키 발급')
    return key.private_key
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// ───────────────────────── 4. .env 저장
/** .env 파일을 읽어 { 키: 줄 } 대신 줄 목록 그대로 다룬다. values의 값은 그대로 한 줄에 쓴다(따옴표는 부르는 쪽에서). */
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
    sheetId = parseSheetId(await ask('쓸 구글 스프레드시트 주소(URL)를 붙여넣으세요'))
    if (!sheetId) log.note('주소 형식이 아닙니다. https://docs.google.com/spreadsheets/d/... 형태로 붙여넣어 주세요.')
  }
  saveEnv({ GOOGLE_SHEET_ID: sheetId })
  log.ok('.env에 시트 주소 저장')

  log.action([
    '1. 방금 붙여넣은 스프레드시트를 브라우저에서 연다.',
    '2. 오른쪽 위 [공유]를 누르고, 아래 이메일을 "편집자"로 추가한다.',
    '',
    `   ${color.bold(email)}`,
  ])
  await ask('공유했으면 엔터를 누르세요')
  log.progress('시트에 연결하는 중...')

  // 방금 저장한 값으로 실제 연결 확인
  process.env.GOOGLE_SHEET_ID = sheetId
  try {
    const { setupSheets } = await import('../src/server/db/sheets.ts')
    await setupSheets()
    log.ok(`연결 성공: 시트에 ${await tableNames()} 탭을 준비했습니다.`)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    if (/permission|403/i.test(msg)) {
      fail('시트에 접근할 수 없습니다. 서비스 계정에 공유가 안 된 것 같아요.', {
        fixes: [`시트의 [공유]에서 이 이메일이 "편집자"로 들어 있는지 확인한다\n   ${color.bold(email)}`, '공유를 고친 뒤 다시 실행한다.'],
        retry: RETRY,
      })
    }
    if (/not found|404/i.test(msg)) {
      fail('시트를 찾을 수 없습니다.', { fixes: ['붙여넣은 주소가 맞는지, 시트가 지워지지 않았는지 확인한다.'], detail: msg, retry: RETRY })
    }
    fail('시트 연결을 확인하지 못했습니다.', { detail: msg, retry: RETRY })
  }
}

/** 시트에 만드는 탭 이름들 (courses / steps / tasks / notices / users) */
async function tableNames() {
  const { TABLES } = await import('../src/server/db/sheets.ts')
  return Object.keys(TABLES).join(' / ')
}

/** 구글 설정은 이미 있을 때: .env를 읽어 시트에 새로 생긴 탭·컬럼만 추가한다(기존 데이터는 그대로). */
async function syncSheets() {
  step(5, '스프레드시트 탭 맞추기')
  process.loadEnvFile(ENV_FILE)
  try {
    const { setupSheets } = await import('../src/server/db/sheets.ts')
    await setupSheets()
    log.ok(`시트에 ${await tableNames()} 탭이 준비되었습니다. (기존 데이터는 그대로)`)
  } catch (e) {
    fail('시트를 확인하지 못했습니다.', {
      detail: e instanceof Error ? e.message : String(e),
      fixes: ['.env의 GOOGLE_* 값이 맞는지, 시트가 서비스 계정에 "편집자"로 공유되어 있는지 확인한다.', '처음부터 다시 설정하려면 다시 실행하고 "새로 설정할까요?"에 y를 입력한다.'],
      retry: RETRY,
    })
  }
}

// ───────────────────────── 6. 관리자 계정
const ADMIN_ID_PATTERN = /^[a-zA-Z0-9._-]{3,32}$/
const MIN_PASSWORD_LENGTH = 8

/**
 * .env에 넣을 값을 따옴표로 감싼다. 작은따옴표·백틱 안의 값은 Node가 글자 그대로 읽는다
 * (큰따옴표는 \" 나 \n을 바꿔 읽어서 쓰지 않는다). 값에 작은따옴표가 있으면 백틱으로 감싼다.
 */
function quoteEnv(value: string): string {
  return value.includes("'") ? `\`${value}\`` : `'${value}'`
}

function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `${MIN_PASSWORD_LENGTH}자 이상으로 정해 주세요.`
  if (password.trim() !== password) return '앞뒤에 공백을 넣을 수 없어요.'
  if (password.includes("'") && password.includes('`')) return "작은따옴표(')와 백틱(`)을 함께 쓸 수 없어요."
  return null
}

async function setupAdmin() {
  step(6, '관리자 계정')
  const env = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8') : ''
  if (/^ADMIN_ID=.+/m.test(env) && /^ADMIN_PASSWORD=.+/m.test(env)) {
    const again = await ask('.env에 이미 관리자 계정이 있습니다. 새로 정할까요? (y/N)')
    if (again.toLowerCase() !== 'y') {
      log.ok('기존 관리자 계정을 그대로 씁니다.')
      return
    }
  }

  log.progress('관리자 화면(/a)에 로그인할 때 쓸 아이디와 비밀번호를 정합니다.')
  let adminId = ''
  while (!ADMIN_ID_PATTERN.test(adminId)) {
    adminId = await ask('관리자 아이디 (영문·숫자·. _ - 로 3~32자)')
    if (!ADMIN_ID_PATTERN.test(adminId)) log.note('영문, 숫자, 점(.), 밑줄(_), 하이픈(-)으로 3~32자를 입력해 주세요.')
  }

  let password = ''
  for (;;) {
    password = await askSecret(`관리자 비밀번호 (${MIN_PASSWORD_LENGTH}자 이상, 입력해도 화면에 보이지 않아요)`)
    const problem = passwordProblem(password)
    if (problem) {
      log.note(problem)
      continue
    }
    if ((await askSecret('비밀번호 확인 (한 번 더 입력)')) === password) break
    log.note('두 비밀번호가 달라요. 처음부터 다시 입력해 주세요.')
  }

  saveEnv({ ADMIN_ID: quoteEnv(adminId), ADMIN_PASSWORD: quoteEnv(password) })
  log.ok(`.env에 관리자 계정 저장 (아이디: ${adminId})`)
}

// ───────────────────────── 실행
/** 모두 끝났을 때: 성공 표시와 다음에 입력할 명령 */
function finish() {
  log.done('설정을 마쳤습니다.')
  console.log('\n  이제 아래 명령으로 실행하세요.')
  log.command('npm run dev', '사용자 화면 http://localhost:5173 · 관리자 화면 http://localhost:5173/a')
  console.log('')
  rl.close()
}

async function main() {
  log.title('Lucademy 구글 시트 설정을 시작합니다.')
  console.log(color.dim('  ? 가 보이면 입력을 기다리는 중이고, ▶ 직접 할 일 이 보이면 브라우저 등에서 직접 해야 할 일이 있어요.'))

  if (existsSync(ENV_FILE) && /^GOOGLE_PRIVATE_KEY=.+/m.test(readFileSync(ENV_FILE, 'utf8'))) {
    const again = await ask('.env에 이미 구글 설정이 있습니다. 새로 설정할까요? (y/N)')
    if (again.toLowerCase() !== 'y') {
      // 구글 설정은 그대로 두고, 새로 생긴 시트 탭과 관리자 계정만 준비한다
      await syncSheets()
      await setupAdmin()
      finish()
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
  log.ok('.env에 서비스 계정과 키 저장 (이 파일은 git에 올라가지 않습니다)')

  await connectSheet(email)
  await setupAdmin()
  finish()
}

try {
  await main()
} catch (e) {
  // 위에서 처리하지 못한 오류도 같은 모양으로 보여준다
  fail('예상하지 못한 오류로 멈췄습니다.', {
    detail: e instanceof Error ? (e.stack ?? e.message) : String(e),
    fixes: ['위 오류 문구를 확인한다. 인터넷 연결이 끊겼거나 구글 쪽 일시 오류일 수 있다.'],
    retry: RETRY,
  })
}
