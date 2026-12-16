// /api/admin/steps
import { Router } from 'express'
import { createTask, getStep, updateStep } from '../../repositories/index.ts'
import { isText } from '../../utils/index.ts'

export const stepsRouter = Router()

// 스텝 수정: 제목을 바꾼다
stepsRouter.patch('/:id', async (req, res) => {
  const { title } = req.body ?? {}
  if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })

  const step = await updateStep(req.params.id, { title: title.trim() })
  if (!step) return void res.status(404).json({ error: '스텝을 찾을 수 없습니다.' })
  res.json(step)
})

// 태스크 추가: 스텝의 태스크 맨 끝에 붙는다. content는 선택.
stepsRouter.post('/:id/tasks', async (req, res) => {
  const { title, content } = req.body ?? {}
  if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })
  if (content !== undefined && typeof content !== 'string') {
    return void res.status(400).json({ error: 'content는 문자열입니다.' })
  }
  const step = await getStep(req.params.id)
  if (!step) return void res.status(404).json({ error: '스텝을 찾을 수 없습니다.' })

  res.status(201).json(await createTask({ stepId: step.id, title: title.trim(), content }))
})
