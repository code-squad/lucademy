// /api/session — 수강생 로그인 상태 확인 · 로그인 · 로그아웃
import { Router } from 'express'
import { clearUserCookie, currentUser, setUserCookie, verifyUserLogin } from '../../auth/user-session.ts'

export const userSessionRouter = Router()

// 지금 로그인한 수강생. 로그인하지 않았으면 { user: null } (오류가 아니다: 첫 화면은 누구나 본다)
userSessionRouter.get('/', async (req, res) => {
  res.json({ user: await currentUser(req) })
})

// 로그인: { loginId, password }가 맞으면 쿠키를 붙인다
userSessionRouter.post('/', async (req, res) => {
  const { loginId, password } = req.body ?? {}
  if (typeof loginId !== 'string' || typeof password !== 'string' || !loginId.trim() || !password) {
    return void res.status(400).json({ error: '아이디와 비밀번호를 입력하세요.' })
  }
  const user = await verifyUserLogin(loginId, password)
  if (!user) return void res.status(401).json({ error: '아이디 또는 비밀번호가 맞지 않습니다.' })
  setUserCookie(req, res, user)
  const { passwordHash: _, ...rest } = user
  res.json({ user: rest })
})

// 로그아웃
userSessionRouter.delete('/', (_req, res) => {
  clearUserCookie(res)
  res.status(204).end()
})
