// /api/courses
import { Router } from 'express'
import { getCourse, listCourses } from '../repositories/index.ts'

export const coursesRouter = Router()

// 코스 목록
coursesRouter.get('/', async (_req, res) => {
  res.json(await listCourses())
})

// 코스 하나
coursesRouter.get('/:id', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(course)
})
