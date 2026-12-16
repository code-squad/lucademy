// /api/admin/tasks
import { Router } from 'express'
import type { TaskUpdate } from '../../../shared/models/index.ts'
import { updateTask } from '../../repositories/index.ts'
import { isText } from '../../utils/index.ts'

export const tasksRouter = Router()

// 태스크 수정: title · content 중 보낸 것만 바꾼다
tasksRouter.patch('/:id', async (req, res) => {
  const { title, content } = req.body ?? {}
  const update: TaskUpdate = {}

  if (title !== undefined) {
    if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })
    update.title = title.trim()
  }
  if (content !== undefined) {
    if (typeof content !== 'string') return void res.status(400).json({ error: 'content는 문자열입니다.' })
    update.content = content
  }
  if (Object.keys(update).length === 0) {
    return void res.status(400).json({ error: '바꿀 값(title, content)이 없습니다.' })
  }

  const task = await updateTask(req.params.id, update)
  if (!task) return void res.status(404).json({ error: '태스크를 찾을 수 없습니다.' })
  res.json(task)
})
