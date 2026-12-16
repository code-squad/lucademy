// 모든 라우터를 한 곳에서 묶는다. 새 리소스를 추가하면 여기에 등록한다.
import { Router } from 'express'
import { coursesRouter } from './courses.ts'
import { stepsRouter } from './steps.ts'
import { tasksRouter } from './tasks.ts'

export const router = Router()

router.get('/health', (_req, res) => {
  res.json({ ok: true })
})

router.use('/courses', coursesRouter)
router.use('/steps', stepsRouter)
router.use('/tasks', tasksRouter)
