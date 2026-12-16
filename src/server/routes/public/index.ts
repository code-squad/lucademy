// /api — 사용자 화면이 쓰는 API. 지금은 로그인 없이 볼 수 있는 것만 있다.
import { Router } from 'express'
import { publicCoursesRouter } from './courses.ts'

export const publicRouter = Router()

publicRouter.use('/courses', publicCoursesRouter)
