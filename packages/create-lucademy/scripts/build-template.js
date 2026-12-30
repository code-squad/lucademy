// npm pack · npm publish 직전에(prepack) 저장소의 지금 프로젝트를 template/ 로 복사한다.
// 템플릿을 따로 관리하지 않고, 저장소 = 템플릿이 되게 한다.
//
// - git이 관리하는 파일(+ 아직 커밋 안 한 새 파일)만 복사한다. .env, node_modules, dist 처럼 무시하는 파일은 들어가지 않는다.
// - 이 패키지 폴더(packages/)와 이 패키지를 배포하는 워크플로(.github/workflows/publish.yml)는 넣지 않는다.
// - .claude/는 AI용 문서(CLAUDE.md, docs/)만 넣는다.
// - npm은 패키지 안의 .gitignore를 빼 버리므로 _gitignore 로 이름을 바꿔 넣고, 만들 때 되돌린다(bin/index.js).
// - 템플릿의 package.json은 이름·버전을 비워 두고, 만들 때 프로젝트 이름으로 채운다.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repoRoot = resolve(pkgDir, '../..')
const templateDir = join(pkgDir, 'template')

/** 템플릿에 넣지 않을 경로 (저장소 기준) */
const EXCLUDE = [/^packages\//, /^\.github\/workflows\/publish\.yml$/, /^\.claude\/(?!CLAUDE\.md$|docs\/)/, /^\.env$/, /^\.env\./, /^\.netlify\//]
const KEEP = [/^\.env\.example$/]
const RENAME = { '.gitignore': '_gitignore' }

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: repoRoot, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .filter((f) => KEEP.some((re) => re.test(f)) || !EXCLUDE.some((re) => re.test(f)))
  .filter((f) => existsSync(join(repoRoot, f))) // 지웠지만 아직 커밋하지 않은 파일은 건너뛴다

rmSync(templateDir, { recursive: true, force: true })
for (const file of files) {
  const out = join(templateDir, RENAME[file] ?? file)
  mkdirSync(dirname(out), { recursive: true })
  cpSync(join(repoRoot, file), out)
}

// 템플릿 .gitignore: 이 패키지만을 위한 줄은 뺀다
const ignorePath = join(templateDir, '_gitignore')
writeFileSync(
  ignorePath,
  readFileSync(ignorePath, 'utf8')
    .split('\n')
    .filter((line) => !line.includes('create-lucademy'))
    .join('\n'),
)

// 템플릿 package.json: 새 프로젝트용으로 정리
const pkgPath = join(templateDir, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.name = 'lucademy-app' // 만들 때 프로젝트 이름으로 바뀐다
pkg.version = '0.1.0'
pkg.private = true
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)

console.log(`template/ 에 ${files.length}개 파일을 담았습니다.`)
