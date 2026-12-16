import type { RequestHandler } from 'express'
import { currentUser } from '../auth/user-session.ts'

/** 로그인한 수강생 요청만 통과시킨다. 아니면 401. 통과하면 res.locals.user에 그 수강생이 들어 있다. */
export const requireUser: RequestHandler = async (req, res, next) => {
  const user = await currentUser(req)
  if (!user) return void res.status(401).json({ error: '로그인이 필요합니다.' })
  res.locals.user = user
  next()
}
