// /api/admin/session — 관리자 로그인 상태 확인 · 로그인 · 로그아웃
import { Router } from 'express'
import { adminCredentials, clearAdminCookie, isAdminLogin, isAdminRequest, setAdminCookie } from '../../auth/admin-session.ts'

export const adminSessionRouter = Router()

// 지금 로그인되어 있는지
adminSessionRouter.get('/', (req, res) => {
  if (!isAdminRequest(req)) return void res.status(401).json({ error: '관리자 로그인이 필요합니다.' })
  res.json({ id: adminCredentials()?.id })
})

// 로그인: { id, password }가 .env의 관리자 계정과 같으면 쿠키를 붙인다
adminSessionRouter.post('/', (req, res) => {
  if (!adminCredentials()) {
    return void res.status(503).json({
      error: '관리자 계정이 설정되지 않았습니다. npm run setup:google 로 정한 뒤 서버를 다시 켜 주세요.',
    })
  }
  const { id, password } = req.body ?? {}
  if (typeof id !== 'string' || typeof password !== 'string' || !isAdminLogin(id.trim(), password)) {
    return void res.status(401).json({ error: '아이디 또는 비밀번호가 맞지 않습니다.' })
  }
  setAdminCookie(req, res)
  res.json({ id: adminCredentials()?.id })
})

// 로그아웃
adminSessionRouter.delete('/', (_req, res) => {
  clearAdminCookie(res)
  res.status(204).end()
})
