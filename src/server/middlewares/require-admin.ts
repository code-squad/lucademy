import type { RequestHandler } from 'express'
import { isAdminRequest } from '../auth/admin-session.ts'

/** 관리자로 로그인한 요청만 통과시킨다. 아니면 401. */
export const requireAdmin: RequestHandler = (req, res, next) => {
  if (isAdminRequest(req)) return next()
  res.status(401).json({ error: '관리자 로그인이 필요합니다.' })
}
