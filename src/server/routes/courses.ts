// /api/courses
import { Router } from 'express'
import { getCourse, listCourses, listSteps, listTasksOfSteps } from '../repositories/index.ts'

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

// 코스 목차: 스텝 목록 + 각 스텝의 태스크
coursesRouter.get('/:id/steps', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })

  const steps = await listSteps(course.id)
  const tasks = await listTasksOfSteps(steps.map((s) => s.id))
  res.json(steps.map((step) => ({ ...step, tasks: tasks.filter((t) => t.stepId === step.id) })))
})
