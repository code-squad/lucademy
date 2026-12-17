// /api/admin/notices — 공지 하나 보기·수정·삭제. 목록과 쓰기는 코스 아래(/api/admin/courses/:id/notices)에 있다.
import { Router } from 'express'
import { deleteNotice, getNotice, updateNotice } from '../../repositories/index.ts'
import { readNoticeInput } from '../../utils/index.ts'

export const noticesRouter = Router()

noticesRouter.get('/:id', async (req, res) => {
  const notice = await getNotice(req.params.id)
  if (!notice) return void res.status(404).json({ error: '공지를 찾을 수 없습니다.' })
  res.json(notice)
})

// 공지 수정: title · content · pinned 중 보낸 것만 바꾼다
noticesRouter.patch('/:id', async (req, res) => {
  const input = readNoticeInput(req.body, false)
  if ('error' in input) return void res.status(400).json({ error: input.error })
  if (Object.keys(input.value).length === 0) {
    return void res.status(400).json({ error: '바꿀 값(title, content, pinned)이 없습니다.' })
  }
  const notice = await updateNotice(req.params.id, input.value)
  if (!notice) return void res.status(404).json({ error: '공지를 찾을 수 없습니다.' })
  res.json(notice)
})

noticesRouter.delete('/:id', async (req, res) => {
  if (!(await deleteNotice(req.params.id))) return void res.status(404).json({ error: '공지를 찾을 수 없습니다.' })
  res.status(204).end()
})
