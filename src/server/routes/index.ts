// 모든 라우터를 한 곳에서 묶는다. 새 리소스를 추가하면 여기에 등록한다.
import { Router } from 'express'
import { requireAdmin } from '../middlewares/require-admin.ts'
import { adminSessionRouter } from './admin-session.ts'
import { coursesRouter } from './courses.ts'
import { stepsRouter } from './steps.ts'
import { tasksRouter } from './tasks.ts'
import { usersRouter } from './users.ts'

export const router = Router()

// ── 누구나
router.get('/health', (_req, res) => {
  res.json({ ok: true })
})
router.use('/admin/session', adminSessionRouter)

// ── 관리자만: 콘텐츠 · 수강생 계정 (로그인하지 않으면 401)
router.use('/courses', requireAdmin, coursesRouter)
router.use('/steps', requireAdmin, stepsRouter)
router.use('/tasks', requireAdmin, tasksRouter)
router.use('/users', requireAdmin, usersRouter)
