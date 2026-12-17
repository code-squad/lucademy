// /api/admin/courses
import { Router } from 'express'
import {
  type CourseUpdate, MAX_ENROLLMENTS_PER_REQUEST, type OutlineOrder, SYLLABUS_MAX_LENGTH,
} from '../../../shared/models/index.ts'
import {
  createCourse, createNotice, createStep, decideEnrollments, enrollUsers, getCourse, getOutline, listCourses, listEnrolledUsers, listNotices,
  listUsers, reorderOutline, unenrollUsers, updateCourse,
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

// 코스의 신청자·수강생 목록 (계정 정보 + 상태 + 신청·결정한 때)
coursesRouter.get('/:id/enrollments', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(await listEnrolledUsers(course.id))
})

const isUserIdList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length > 0 && v.length <= MAX_ENROLLMENTS_PER_REQUEST && v.every((id) => typeof id === 'string' && id !== '')

// 관리자가 바로 수강생으로 등록: { userIds: [...] }. 신청 중·반려된 사람은 승인으로 바꾸고, 이미 수강생이면 건너뛴다.
// 없는 계정이 섞여 있으면 404이고 아무도 등록하지 않는다.
coursesRouter.post('/:id/enrollments', async (req, res) => {
  const userIds: unknown = req.body?.userIds
  if (!isUserIdList(userIds)) {
    return void res.status(400).json({ error: `userIds에 등록할 수강생 id를 1~${MAX_ENROLLMENTS_PER_REQUEST}개 넣어 주세요.` })
  }
  const [course, users] = await Promise.all([getCourse(req.params.id), listUsers()])
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  const known = new Set(users.map((u) => u.id))
  const missing = userIds.filter((id) => !known.has(id)).length
  if (missing > 0) return void res.status(404).json({ error: `없는 수강생이 ${missing}명 있습니다. 목록을 새로 고쳐 주세요.` })

  res.json(await enrollUsers(course.id, userIds))
})

// 수강신청 승인·반려: { userIds: [...] }. 신청 중인 사람만 바꾸고 나머지는 건너뛴다.
for (const [action, to, verb] of [['approve', 'approved', '승인'], ['reject', 'rejected', '반려']] as const) {
  coursesRouter.post(`/:id/enrollments/${action}`, async (req, res) => {
    const userIds: unknown = req.body?.userIds
    if (!isUserIdList(userIds)) {
      return void res.status(400).json({ error: `userIds에 ${verb}할 신청자 id를 1~${MAX_ENROLLMENTS_PER_REQUEST}개 넣어 주세요.` })
    }
    const course = await getCourse(req.params.id)
    if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
    res.json(await decideEnrollments(course.id, userIds, to))
  })
}

// 수강 취소: { userIds: [...] }. 수강생(승인된 사람)의 줄을 지운다. 계정은 지우지 않는다.
coursesRouter.delete('/:id/enrollments', async (req, res) => {
  const userIds: unknown = req.body?.userIds
  if (!isUserIdList(userIds)) {
    return void res.status(400).json({ error: `userIds에 수강을 취소할 수강생 id를 1~${MAX_ENROLLMENTS_PER_REQUEST}개 넣어 주세요.` })
  }
  const course = await getCourse(req.params.id)
  if (!course) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(await unenrollUsers(course.id, userIds))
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
