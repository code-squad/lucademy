// 로컬·일반 서버 실행: npm run dev
import { app } from './app.ts'
import { setupSheets } from './db/sheets.ts'

const port = Number(process.env.PORT ?? 8787)

await setupSheets()

app
  .listen(port, () => console.log(`Lucademy API: http://localhost:${port}`))
  .on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`✖ ${port}번 포트를 다른 프로그램이 쓰고 있습니다. 다른 포트로 실행하세요: PORT=8788 npm run dev`)
      process.exit(1)
    }
    throw err
  })
