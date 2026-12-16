// /api/courses — 사용자 화면의 코스 목록. 누구나 볼 수 있고, 공개한 코스만 내보낸다.
import { Router } from 'express'
import { listPublishedCourses } from '../../repositories/index.ts'

export const publicCoursesRouter = Router()

publicCoursesRouter.get('/', async (_req, res) => {
  res.json(await listPublishedCourses())
})
