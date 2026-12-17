// 로컬·일반 서버 실행: npm run dev
// 시작할 때의 성공·실패를 터미널에 눈에 띄게 보여준다(utils/terminal.ts). 실패하면 해결 방법과 다시 실행할 명령도 보여준다.
import { color, commandText, log } from './utils/terminal.ts'

// PORT는 다른 도구(Vite, 미리보기, 호스팅)가 자동으로 넣는 경우가 많아 API 전용 변수를 쓴다
const port = Number(process.env.API_PORT ?? 8787)

// 앱을 불러올 때 시트 설정(환경 변수)을 확인한다. 빠졌으면 여기서 알아보기 쉽게 알려주고 멈춘다.
let app: typeof import('./app.ts').app
let setupSheets: typeof import('./db/sheets.ts').setupSheets
try {
  ;({ app } = await import('./app.ts'))
  ;({ setupSheets } = await import('./db/sheets.ts'))
} catch (err) {
  const message = err instanceof Error ? err.message : String(err)
  if (/환경 변수/.test(message)) {
    log.error('.env에 구글 시트 설정이 없습니다.', {
      fixes: [`구글 시트를 연결하는 설정을 먼저 실행한다\n${commandText('npm run setup:google')}`, '직접 넣으려면 .env.example을 .env로 복사해 값을 채운다 (README의 "구글 시트 연결").'],
      retry: 'npm run dev',
    })
  } else {
    log.error('서버를 시작하지 못했습니다.', { detail: err instanceof Error ? (err.stack ?? message) : message, retry: 'npm run dev' })
  }
  process.exit(1)
}

// 요청부터 받기 시작하고, 시트 준비(없는 탭·컬럼 추가)는 그다음에 한다.
// 시트 준비를 기다렸다가 열면, 그사이 화면에서 보낸 첫 요청이 실패한다.
// 포트가 열린 것을 확인한 뒤에 시트에 연결한다(포트 문제와 시트 문제가 섞여 보이지 않게).
// Express 5의 listen 콜백은 실패했을 때도 불리고, 그때 오류를 넘겨준다.
await new Promise<void>((resolve) => {
  app.listen(port, (err?: NodeJS.ErrnoException) => {
    if (err?.code === 'EADDRINUSE') {
      log.error(`${port}번 포트를 다른 프로그램이 쓰고 있습니다.`, {
        fixes: ['이미 켜 둔 npm run dev가 있으면 그 터미널에서 Ctrl+C로 끈다.', `또는 다른 포트로 실행한다\n${commandText('API_PORT=8788 npm run dev')}`],
      })
      process.exit(1)
    }
    if (err) {
      log.error('API 서버를 열지 못했습니다.', { detail: err.message, retry: 'npm run dev' })
      process.exit(1)
    }
    log.ok(`API 서버 시작: http://localhost:${port}`)
    resolve()
  })
})

log.progress('구글 시트에 연결하는 중...')
try {
  await setupSheets()
  log.ok('시트 연결 완료')
  console.log(`\n  ${color.bold('브라우저에서 열기')}  사용자 화면 http://localhost:5173 · 관리자 화면 http://localhost:5173/a\n`)
} catch (err) {
  const message = err instanceof Error ? err.message : String(err)
  log.error('구글 시트에 연결하지 못했습니다.', {
    detail: message,
    fixes: [
      /permission|403/i.test(message)
        ? '시트의 [공유]에 서비스 계정 이메일(.env의 GOOGLE_SERVICE_ACCOUNT_EMAIL)이 "편집자"로 들어 있는지 확인한다.'
        : '.env의 GOOGLE_SHEET_ID · GOOGLE_SERVICE_ACCOUNT_EMAIL · GOOGLE_PRIVATE_KEY 값이 맞는지 확인한다.',
      `설정을 처음부터 다시 하려면\n${commandText('npm run setup:google')}`,
    ],
    retry: 'npm run dev',
  })
  process.exit(1)
}
