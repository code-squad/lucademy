// /api/session — 수강생 로그인 상태 확인 · 로그인 · 로그아웃 · 비밀번호 변경
import { Router } from 'express'
import { MIN_PASSWORD_LENGTH } from '../../../shared/models/index.ts'
import { verifyPassword } from '../../auth/password.ts'
import { clearUserCookie, currentUser, setUserCookie, verifyUserLogin } from '../../auth/user-session.ts'
import { requireUser } from '../../middlewares/require-user.ts'
import { findUserById, resetPasswords } from '../../repositories/index.ts'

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

// 비밀번호 변경: { currentPassword, newPassword }. 로그인한 수강생이 자기 비밀번호를 바꾼다.
// 지금 비밀번호가 틀리면 400(401이 아니다: 로그인은 되어 있으므로 화면이 로그인 창으로 보내지 않게).
// 바꾸면 다른 기기의 로그인은 풀리고(쿠키 서명에 비밀번호 해시가 들어간다), 지금 브라우저는 새 쿠키로 로그인을 이어 간다.
userSessionRouter.put('/password', requireUser, async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {}
  if (typeof currentPassword !== 'string' || !currentPassword || typeof newPassword !== 'string') {
    return void res.status(400).json({ error: '지금 비밀번호와 새 비밀번호를 입력하세요.' })
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return void res.status(400).json({ error: `새 비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이에요.` })
  }
  const id = (res.locals.user as { id: string }).id
  const account = await findUserById(id)
  if (!account || !(await verifyPassword(currentPassword, account.passwordHash))) {
    return void res.status(400).json({ error: '지금 비밀번호가 맞지 않아요.' })
  }
  if (currentPassword === newPassword) {
    return void res.status(400).json({ error: '새 비밀번호가 지금 비밀번호와 같아요.' })
  }
  await resetPasswords([{ id, password: newPassword }])
  const updated = await findUserById(id)
  if (updated) setUserCookie(req, res, updated)
  res.status(204).end()
})

// 로그아웃
userSessionRouter.delete('/', (_req, res) => {
  clearUserCookie(res)
  res.status(204).end()
})
