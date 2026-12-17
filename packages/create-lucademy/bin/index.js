#!/usr/bin/env node
// npm create @code-squad/lucademy [폴더 이름]
// 템플릿(template/)을 새 폴더에 복사하고, 다음에 할 일을 알려준다. 의존성 없이 Node 기본 모듈만 쓴다.
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const templateDir = resolve(dirname(fileURLToPath(import.meta.url)), '../template')
const DEFAULT_NAME = 'my-lucademy'

// 줄의 종류마다 모양을 고정한다 (만든 프로젝트의 npm run setup:google, npm run dev와 같은 모양):
//   $ 명령  입력할 명령(굵은 파랑) · ? 입력을 기다림 · · 진행 중(흐리게) · ✔ 성공(초록) · ✖ 오류(빨강) · ▶ 직접 할 일(노란 막대)
const useColor = !process.env.NO_COLOR && (Boolean(process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') || Boolean(process.stdout.isTTY))
const paint = (open, close) => (s) => (useColor ? `\x1b[${open}m${s}\x1b[${close}m` : s)
const bold = paint(1, 22)
const dim = paint(2, 22)
const red = paint(31, 39)
const green = paint(32, 39)
const yellow = paint(33, 39)
const cyan = paint(36, 39)
const command = (cmd) => bold(cyan(`$ ${cmd}`))

const fail = (message, fixes = []) => {
  console.error(`\n${bold(red(`✖ 오류: ${message}`))}`)
  if (fixes.length) {
    console.error(`\n  ${bold('해결 방법')}`)
    fixes.forEach((fix, i) => console.error(`  ${i + 1}. ${fix}`))
  }
  console.error('')
  process.exit(1)
}

/** 폴더 이름을 npm 패키지 이름으로 쓸 수 있게 바꾼다 (소문자, 영문·숫자·-·_·.) */
const toPackageName = (name) =>
  name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9._-]/g, '').replace(/^[._-]+/, '') || DEFAULT_NAME

async function askName() {
  if (!process.stdin.isTTY) return DEFAULT_NAME
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(`  ${bold(cyan('?'))} 프로젝트 폴더 이름 ${dim(`(그냥 엔터: ${DEFAULT_NAME}) >`)} `)
  rl.close()
  return answer.trim() || DEFAULT_NAME
}

const arg = process.argv.slice(2).find((a) => !a.startsWith('-'))
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`\n사용법: npm create @code-squad/lucademy ${dim('[폴더 이름]')}\n`)
  process.exit(0)
}

console.log(`\n${bold('Lucademy')} 프로젝트를 만듭니다.`)
if (!existsSync(templateDir)) fail('템플릿을 찾을 수 없습니다. 패키지가 올바르게 설치되지 않았습니다.', [`최신 버전으로 다시 실행한다: ${command('npm create @code-squad/lucademy@latest')}`])

const dirName = arg ?? (await askName())
const target = resolve(process.cwd(), dirName)
if (existsSync(target) && readdirSync(target).length > 0) {
  fail(`${relative(process.cwd(), target) || '.'} 폴더가 비어 있지 않습니다.`, [
    `다른 폴더 이름으로 다시 실행한다: ${command('npm create @code-squad/lucademy@latest 새-폴더-이름')}`,
    '또는 비어 있는 폴더 안에서 실행한다.',
  ])
}

console.log(dim('  · 프로젝트 파일 복사 중...'))
cpSync(templateDir, target, { recursive: true })
if (existsSync(join(target, '_gitignore'))) renameSync(join(target, '_gitignore'), join(target, '.gitignore'))

const pkgPath = join(target, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.name = toPackageName(basename(target))
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)

const cd = relative(process.cwd(), target)
const major = Number(process.versions.node.split('.')[0])
console.log(`  ${green('✔')} ${bold(cd || '.')} 폴더에 프로젝트를 만들었습니다.`)
if (major < 24) console.log(`  ${yellow('!')} 지금 Node ${process.versions.node}입니다. Lucademy는 Node 24 이상에서 실행하세요.`)

// 사용자가 입력할 명령과, 각 명령이 잘 끝났을 때 보이는 표시를 함께 알려준다
const bar = yellow('┃')
const steps = [
  ...(cd ? [{ title: '프로젝트 폴더로 이동', cmd: `cd ${cd}` }] : []),
  { title: '필요한 패키지 설치 (1~2분)', cmd: 'npm install', doneWhen: '"added ... packages"가 보이면 끝' },
  { title: '구글 시트 연결 + 관리자 계정 정하기', cmd: 'npm run setup:google', doneWhen: `초록색 "${green('✔ 설정을 마쳤습니다.')}"가 보이면 끝` },
  { title: '실행', cmd: 'npm run dev', doneWhen: `"${green('✔')} 시트 연결 완료"가 보이면 브라우저에서 http://localhost:5173` },
]
console.log(`\n${bold(yellow('▶ 직접 할 일'))} ${dim('아래 명령을 한 줄씩 입력하세요. 앞 명령이 끝난 뒤에 다음 명령을 입력합니다.')}`)
steps.forEach((s, i) => {
  console.log(bar)
  console.log(`${bar} ${bold(`${i + 1}. ${s.title}`)}`)
  console.log(`${bar}    ${command(s.cmd)}`)
  if (s.doneWhen) console.log(`${bar}    ${dim('→')} ${s.doneWhen}`)
})
console.log('')
console.log(`  ${bold('로그 읽는 법')}  ${command('명령')} 입력할 명령   ${bold(cyan('?'))} 입력을 기다리는 중   ${yellow('▶')} 직접 할 일   ${green('✔')} 성공   ${red('✖')} 오류 (바로 아래에 해결 방법)`)
console.log(`\n  자세한 설명은 ${bold('README.md')}를 보세요.\n`)
