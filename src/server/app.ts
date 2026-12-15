// Express 앱 조립. 서버 실행(listen)은 server.ts에서 한다.
// (나중에 Netlify 같은 서버리스에 올릴 때 이 app을 그대로 감싸서 쓴다)
import express from 'express'
import { errorHandler } from './middlewares/error-handler.ts'
import { notFound } from './middlewares/not-found.ts'
import { router } from './routes/index.ts'

export const app = express()

app.use(express.json())
app.use('/api', router) // 모든 API는 /api 아래 (나중에 붙일 화면 주소와 구분)

// 없는 주소 · 서버 오류 (순서 중요: 라우터 뒤에 둔다)
app.use(notFound)
app.use(errorHandler)
