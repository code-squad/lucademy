// Express 앱 조립. 서버 실행(listen)은 server.ts에서 한다.
// Netlify에서는 netlify/functions/api.ts가 이 app을 그대로 감싸서 함수로 띄운다.
import express from 'express'
import { errorHandler } from './middlewares/error-handler.ts'
import { notFound } from './middlewares/not-found.ts'
import { router } from './routes/index.ts'

export const app = express()

// 기본 한도(100KB)는 한글 3만 자 남짓이라 긴 태스크 본문·강의계획서가 막힌다. 시트 한 칸(5만 자, 한글이면 약 150KB)보다 넉넉하게 둔다.
app.use(express.json({ limit: '1mb' }))
app.use('/api', router) // 모든 API는 /api 아래 (나중에 붙일 화면 주소와 구분)

// 없는 주소 · 서버 오류 (순서 중요: 라우터 뒤에 둔다)
app.use(notFound)
app.use(errorHandler)
