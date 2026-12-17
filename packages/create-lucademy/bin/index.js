#!/usr/bin/env node
// npm create @code-squad/lucademy [폴더 이름]
// 템플릿(template/)을 새 폴더에 복사하고, 다음에 할 일을 알려준다. 의존성 없이 Node 기본 모듈만 쓴다.
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const templateDir = resolve(dirname(fileURLToPath(import.meta.url)), '../template')
const DEFAULT_NAME = 'my-lucademy'

const bold = (s) => `\x1b[1m${s}\x1b[0m`
const dim = (s) => `\x1b[2m${s}\x1b[0m`
const fail = (message) => {
  console.error(`\n✖ ${message}\n`)
  process.exit(1)
}

/** 폴더 이름을 npm 패키지 이름으로 쓸 수 있게 바꾼다 (소문자, 영문·숫자·-·_·.) */
const toPackageName = (name) =>
  name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9._-]/g, '').replace(/^[._-]+/, '') || DEFAULT_NAME

async function askName() {
  if (!process.stdin.isTTY) return DEFAULT_NAME
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(`프로젝트 폴더 이름 ${dim(`(${DEFAULT_NAME})`)}: `)
  rl.close()
  return answer.trim() || DEFAULT_NAME
}

const arg = process.argv.slice(2).find((a) => !a.startsWith('-'))
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`\n사용법: npm create @code-squad/lucademy ${dim('[폴더 이름]')}\n`)
  process.exit(0)
}

console.log(`\n${bold('Lucademy')} 프로젝트를 만듭니다.\n`)
if (!existsSync(templateDir)) fail('템플릿을 찾을 수 없습니다. 패키지가 올바르게 설치되지 않았습니다.')

const dirName = arg ?? (await askName())
const target = resolve(process.cwd(), dirName)
if (existsSync(target) && readdirSync(target).length > 0) {
  fail(`${relative(process.cwd(), target) || '.'} 폴더가 비어 있지 않습니다. 다른 이름을 쓰거나 빈 폴더에서 실행하세요.`)
}

cpSync(templateDir, target, { recursive: true })
if (existsSync(join(target, '_gitignore'))) renameSync(join(target, '_gitignore'), join(target, '.gitignore'))

const pkgPath = join(target, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.name = toPackageName(basename(target))
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)

const cd = relative(process.cwd(), target)
const major = Number(process.versions.node.split('.')[0])
console.log(`✔ ${bold(cd || '.')} 에 만들었습니다.\n`)
if (major < 24) console.log(`! 지금 Node ${process.versions.node}입니다. Lucademy는 Node 24 이상에서 실행하세요.\n`)
console.log('다음 순서로 시작하세요:\n')
if (cd) console.log(`  cd ${cd}`)
console.log('  npm install')
console.log(`  npm run setup:google   ${dim('# 구글 시트 연결 + 관리자 계정 정하기')}`)
console.log(`  npm run dev            ${dim('# http://localhost:5173 (관리자: /a)')}\n`)
console.log(`자세한 설명은 ${bold('README.md')}를 보세요.\n`)
