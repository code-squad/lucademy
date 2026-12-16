// /api — 사용자 화면이 쓰는 API.
// 코스 목록은 누구나 볼 수 있다. 수강생 로그인은 /api/session (auth/user-session.ts).
import { Router } from 'express'
import { userCoursesRouter } from './courses.ts'
import { userSessionRouter } from './session.ts'

export const userRouter = Router()

userRouter.use('/session', userSessionRouter)
userRouter.use('/courses', userCoursesRouter)
