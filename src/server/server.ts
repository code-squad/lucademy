// 로컬·일반 서버 실행: npm run dev
import { app } from './app.ts'
import { setupSheets } from './db/sheets.ts'

// PORT는 다른 도구(Vite, 미리보기, 호스팅)가 자동으로 넣는 경우가 많아 API 전용 변수를 쓴다
const port = Number(process.env.API_PORT ?? 8787)

// 요청부터 받기 시작하고, 시트 준비(없는 탭·컬럼 추가)는 그다음에 한다.
// 시트 준비를 기다렸다가 열면, 그사이 화면에서 보낸 첫 요청이 실패한다.
app
  .listen(port, () => console.log(`Lucademy API: http://localhost:${port}`))
  .on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`✖ ${port}번 포트를 다른 프로그램이 쓰고 있습니다. 다른 포트로 실행하세요: API_PORT=8788 npm run dev`)
      process.exit(1)
    }
    throw err
  })

try {
  await setupSheets()
  console.log('✔ 시트 준비 완료')
} catch (err) {
  console.error('✖ 시트에 연결하지 못했습니다. .env 값과 시트 공유 설정을 확인하세요.')
  console.error(err)
  process.exit(1)
}
