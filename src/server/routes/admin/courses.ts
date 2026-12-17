// /api/admin/courses
import { Router } from 'express'
import { type CourseUpdate, type OutlineOrder, SYLLABUS_MAX_LENGTH } from '../../../shared/models/index.ts'
import {
  createCourse, createNotice, createStep, getCourse, getOutline, listCourses, listNotices, reorderOutline, updateCourse,
} from '../../repositories/index.ts'
import { isText, readNoticeInput } from '../../utils/index.ts'

export const coursesRouter = Router()

// 코스 목록
coursesRouter.get('/', async (_req, res) => {
  res.json(await listCourses())
})

// 코스 만들기: title은 꼭, description은 선택. 새 코스는 초안으로 시작하고 목록 맨 뒤에 붙는다.
coursesRouter.post('/', async (req, res) => {
  const { title, description, status } = req.body ?? {}
  if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })
  if (description !== undefined && typeof description !== 'string') {
    return void res.status(400).json({ error: 'description은 문자열입니다.' })
  }
  if (status !== undefined && status !== 'draft' && status !== 'published') {
    return void res.status(400).json({ error: "status는 'draft' 또는 'published'입니다." })
  }

  const course = await createCourse({ title: title.trim(), description: description?.trim(), status })
  res.status(201).json(course)
})

// 코스 하나
coursesRouter.get('/:id', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(course)
})

// 코스 정보 수정: title · description · status · syllabus 중 보낸 것만 바꾼다
coursesRouter.patch('/:id', async (req, res) => {
  const { title, description, status, syllabus } = req.body ?? {}
  const update: CourseUpdate = {}

  if (title !== undefined) {
    if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })
    update.title = title.trim()
  }
  if (description !== undefined) {
    if (typeof description !== 'string') return void res.status(400).json({ error: 'description은 문자열입니다.' })
    update.description = description.trim()
  }
  if (status !== undefined) {
    if (status !== 'draft' && status !== 'published') {
      return void res.status(400).json({ error: "status는 'draft' 또는 'published'입니다." })
    }
    update.status = status
  }
  // 강의계획서: 빈 문자열이면 지운다. 끝의 빈 줄만 정리하고 앞의 들여쓰기(마크다운 코드 등)는 그대로 둔다.
  if (syllabus !== undefined) {
    if (typeof syllabus !== 'string') return void res.status(400).json({ error: 'syllabus는 문자열입니다.' })
    if (syllabus.length > SYLLABUS_MAX_LENGTH) {
      return void res.status(400).json({ error: `강의계획서는 ${SYLLABUS_MAX_LENGTH.toLocaleString()}자까지 쓸 수 있어요.` })
    }
    update.syllabus = syllabus.trimEnd()
  }
  if (Object.keys(update).length === 0) {
    return void res.status(400).json({ error: '바꿀 값(title, description, status, syllabus)이 없습니다.' })
  }

  const course = await updateCourse(req.params.id, update)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(course)
})

// 코스 목차: 스텝 목록 + 각 스텝의 태스크
coursesRouter.get('/:id/steps', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })

  res.json(await getOutline(course.id))
})

// 스텝 추가: 코스 목차 맨 끝에 붙는다
coursesRouter.post('/:id/steps', async (req, res) => {
  const { title } = req.body ?? {}
  if (!isText(title)) return void res.status(400).json({ error: '제목을 입력해 주세요.' })
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })

  res.status(201).json(await createStep({ courseId: course.id, title: title.trim() }))
})

// 코스의 공지 목록: 고정 공지 먼저, 그다음 최근 것부터
coursesRouter.get('/:id/notices', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(await listNotices(course.id))
})

// 공지 쓰기: title은 꼭, content·pinned는 선택
coursesRouter.post('/:id/notices', async (req, res) => {
  const input = readNoticeInput(req.body, true)
  if ('error' in input) return void res.status(400).json({ error: input.error })
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })

  const { title = '', content = '', pinned = false } = input.value
  res.status(201).json(await createNotice(course.id, { title, content, pinned }))
})

// 목차 순서 변경: 스텝과 태스크의 순서를 한 번에 저장한다 (태스크는 같은 스텝 안에서만 움직인다)
coursesRouter.put('/:id/order', async (req, res) => {
  if (!isOutlineOrder(req.body)) {
    return void res.status(400).json({ error: 'steps는 { id, taskIds } 목록입니다.' })
  }
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })

  const outline = await reorderOutline(course.id, req.body)
  if (!outline) {
    return void res.status(409).json({ error: '그사이 목차가 바뀌었습니다. 새로고침한 뒤 다시 시도해 주세요.' })
  }
  res.json(outline)
})

const isOutlineOrder = (body: unknown): body is OutlineOrder => {
  const steps = (body as OutlineOrder | undefined)?.steps
  return Array.isArray(steps) && steps.every(
    (s) => isText(s?.id) && Array.isArray(s.taskIds) && s.taskIds.every(isText),
  )
}
