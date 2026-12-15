import type { ErrorRequestHandler } from 'express'

/** 라우트에서 던져진 오류를 JSON 응답으로 바꾼다. 반드시 마지막에 등록한다. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return void res.status(400).json({ error: '요청 본문이 올바른 JSON이 아닙니다.' })
  }
  console.error(err)
  res.status(500).json({ error: '서버 오류가 발생했습니다.' })
}
