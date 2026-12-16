// Netlify Function: /api/* 요청을 받아 Express 앱(src/server/app.ts)에 그대로 넘긴다.
// 로컬의 npm run dev와 같은 코드가 돈다. 화면(dist/)은 Netlify가 정적 파일로 따로 보낸다.
//
// 주소: netlify.toml이 /api/* 를 /.netlify/functions/api/* 로 보낸다.
// 함수가 받는 경로는 둘 중 어느 모양이든 올 수 있어서, 앞을 /api 로 맞춘 뒤 앱에 넘긴다.
//
// 시트 준비(없는 탭·컬럼 추가)는 하지 않는다. 함수는 요청마다 새로 뜰 수 있어서 매번 하면 느리다.
// 새 표를 추가했을 때는 로컬에서 npm run dev를 한 번 켜면 준비된다.
import express from 'express'
import serverless from 'serverless-http'
import { app } from '../../src/server/app.ts'

const FUNCTION_PREFIX = /^\/\.netlify\/functions\/api(?=\/|\?|$)/

const wrapper = express()
// Netlify 앞단(프록시)이 붙인 X-Forwarded-Proto를 믿는다: https 접속이면 req.secure가 참이 되어
// 로그인 쿠키에 secure가 붙는다(https에서만 보낸다).
wrapper.set('trust proxy', true)
wrapper.use((req, _res, next) => {
  req.url = req.url.replace(FUNCTION_PREFIX, '/api')
  next()
})
wrapper.use(app)

export const handler = serverless(wrapper)
