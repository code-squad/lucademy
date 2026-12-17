// 터미널 출력 모양을 한 곳에서 정한다 (npm run setup:google, npm run dev, npm run try 공용).
// 사용자가 헷갈리지 않도록 줄의 종류마다 모양을 고정한다:
//
//   ━━ 3/6  클라우드 프로젝트 준비          단계 제목 (굵은 파랑)
//     · Sheets API 켜는 중...              진행 중 (흐리게) — 기다리면 된다
//     ✔ Sheets API 사용 설정               성공 (초록)
//     ! 이미 있는 계정을 씁니다            알림 (노랑) — 읽기만 하면 된다
//   ▶ 직접 할 일                           사용자가 직접 해야 하는 일 (노란 막대로 묶음)
//   ┃ 시트의 [공유]를 눌러 ...
//     ? 시트 주소를 붙여넣으세요 >          입력을 기다림 (파랑 ?)
//       $ npm run setup:google             사용자가 입력할 명령 (굵은 파랑, $ 로 시작)
//   ✖ 오류: ...                            실패 (빨강) + 해결 방법 + 다시 실행할 명령
//
// 색은 터미널일 때만 쓴다. NO_COLOR가 있으면 끄고, FORCE_COLOR나 --color 인자가 있으면 켠다.
// (npm run dev는 concurrently가 출력을 받아 넘기므로 터미널인지 알 수 없어서, package.json에서 --color를 넘긴다)

const useColor =
  !process.env.NO_COLOR &&
  (process.argv.includes('--color') ||
    Boolean(process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') ||
    Boolean(process.stdout.isTTY))

const paint = (open: number, close: number) => (s: string) => (useColor ? `\x1b[${open}m${s}\x1b[${close}m` : s)

export const color = {
  bold: paint(1, 22),
  dim: paint(2, 22),
  red: paint(31, 39),
  green: paint(32, 39),
  yellow: paint(33, 39),
  cyan: paint(36, 39),
}
const { bold, dim, red, green, yellow, cyan } = color

/** 글 안에 넣는 명령 표시 ($ 명령, 굵은 파랑). 해결 방법이나 직접 할 일 안에서 쓴다. */
export const commandText = (cmd: string) => bold(cyan(`$ ${cmd}`))

/** 여러 줄 글의 각 줄 앞에 prefix를 붙인다 */
const prefixLines = (text: string, prefix: string) =>
  text
    .split('\n')
    .map((line) => prefix + line)
    .join('\n')

export const log = {
  /** 스크립트 맨 처음의 제목 */
  title(text: string) {
    console.log(`\n${bold(text)}`)
  },

  /** 단계 제목: ━━ 3/6  제목 */
  step(n: number, total: number, title: string) {
    console.log(`\n${bold(cyan(`━━ ${n}/${total}  ${title}`))}`)
  },

  /** 진행 중인 일 (기다리면 되는 일) */
  progress(text: string) {
    console.log(dim(`  · ${text}`))
  },

  /** 끝난 일 */
  ok(text: string) {
    console.log(`  ${green('✔')} ${text}`)
  },

  /** 알아 두면 좋은 일 (멈추지 않음) */
  note(text: string) {
    console.log(`  ${yellow('!')} ${text}`)
  },

  /** 사용자가 직접 해야 하는 일. 노란 막대로 묶어 다른 로그와 구분한다. */
  action(lines: string[]) {
    console.log(`\n${bold(yellow('▶ 직접 할 일'))}`)
    for (const line of lines) console.log(prefixLines(line, `${yellow('┃')} `))
    console.log('')
  },

  /** 사용자가 입력할 명령 한 줄: $ 명령   # 설명 */
  command(cmd: string, note?: string) {
    console.log(`    ${commandText(cmd)}${note ? `   ${dim(`# ${note}`)}` : ''}`)
  },

  /** 입력을 기다리는 질문의 앞부분 (? 질문 > ) */
  question(text: string) {
    return `  ${bold(cyan('?'))} ${text} ${dim('>')} `
  },

  /**
   * 실패: 무엇이 잘못됐는지 + 해결 방법(번호) + 다시 실행할 명령.
   * detail은 도구가 낸 원래 오류 문구(흐리게, 들여써서 아래에).
   */
  error(message: string, opts: { fixes?: string[]; retry?: string; detail?: string } = {}) {
    console.error(`\n${bold(red(`✖ 오류: ${message}`))}`)
    if (opts.detail) console.error(dim(prefixLines(opts.detail.trim(), '    ')))
    if (opts.fixes?.length) {
      console.error(`\n  ${bold('해결 방법')}`)
      opts.fixes.forEach((fix, i) => console.error(prefixLines(fix, '     ').replace(/^ {5}/, `  ${i + 1}. `)))
    }
    if (opts.retry) {
      console.error(`\n  ${bold('고친 뒤 다시 실행')}`)
      console.error(`    ${commandText(opts.retry)}`)
    }
    console.error('')
  },

  /** 모두 끝났을 때의 마무리 */
  done(text: string) {
    console.log(`\n${bold(green(`✔ ${text}`))}`)
  },
}
