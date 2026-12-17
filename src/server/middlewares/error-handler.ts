import type { ErrorRequestHandler } from 'express'

/** 라우트에서 던져진 오류를 JSON 응답으로 바꾼다. 반드시 마지막에 등록한다. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return void res.status(400).json({ error: '요청 본문이 올바른 JSON이 아닙니다.' })
  }
  if (err?.type === 'entity.too.large') {
    return void res.status(413).json({ error: '보낸 내용이 너무 깁니다. 내용을 줄여 주세요.' })
  }
  console.error(err)
  res.status(500).json({ error: '서버 오류가 발생했습니다.' })
}
