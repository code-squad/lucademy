// /api/courses — 사용자 화면의 코스. 공개한 코스만 내보낸다.
import { Router } from 'express'
import { requireUser } from '../../middlewares/require-user.ts'
import { getPublishedCourse, listPublishedCourses } from '../../repositories/index.ts'

export const userCoursesRouter = Router()

// 코스 목록: 누구나 본다
userCoursesRouter.get('/', async (_req, res) => {
  res.json(await listPublishedCourses())
})

// 코스 하나 + 목차(스텝·태스크 제목): 로그인한 수강생만. 없거나 초안이면 404.
userCoursesRouter.get('/:id', requireUser, async (req, res) => {
  const detail = await getPublishedCourse(req.params.id)
  if (!detail) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(detail)
})
