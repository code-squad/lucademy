// /api/admin — 관리자 화면이 쓰는 API. 로그인(session)만 빼고 모두 관리자 로그인이 필요하다(아니면 401).
import { Router } from 'express'
import { requireAdmin } from '../../middlewares/require-admin.ts'
import { coursesRouter } from './courses.ts'
import { noticesRouter } from './notices.ts'
import { adminSessionRouter } from './session.ts'
import { stepsRouter } from './steps.ts'
import { tasksRouter } from './tasks.ts'
import { usersRouter } from './users.ts'

export const adminRouter = Router()

adminRouter.use('/session', adminSessionRouter)

adminRouter.use(requireAdmin)
adminRouter.use('/courses', coursesRouter)
adminRouter.use('/steps', stepsRouter)
adminRouter.use('/tasks', tasksRouter)
adminRouter.use('/notices', noticesRouter)
adminRouter.use('/users', usersRouter)
