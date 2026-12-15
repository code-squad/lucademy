import type { RequestHandler } from 'express'

/** 어느 라우트에도 걸리지 않은 요청 */
export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: '없는 API입니다.' })
}
