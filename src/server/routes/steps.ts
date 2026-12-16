// /api/steps
import { Router } from 'express'
import { updateStep } from '../repositories/index.ts'
import { isText } from '../utils/index.ts'

export const stepsRouter = Router()

// 스텝 수정: 제목을 바꾼다
stepsRouter.patch('/:id', async (req, res) => {
  const { title } = req.body ?? {}
  if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })

  const step = await updateStep(req.params.id, { title: title.trim() })
  if (!step) return void res.status(404).json({ error: '스텝을 찾을 수 없습니다.' })
  res.json(step)
})
