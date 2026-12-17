// /api/courses — 사용자 화면의 코스. 공개한 코스만 내보낸다.
// 코스 정보·목차·강의계획서·공지는 누구나 보고, 수강신청은 로그인한 수강생이, 태스크 본문은 수강 승인된 수강생만 본다.
import { Router } from 'express'
import { requireUser } from '../../middlewares/require-user.ts'
import type { NoticeDetail, NoticeSummary, User } from '../../../shared/models/index.ts'
import {
  getCourse, getEnrollmentStatus, getNotice, getPublishedCourse, getPublishedTask, listNotices, listPublishedCourses, requestEnrollment,
} from '../../repositories/index.ts'

export const userCoursesRouter = Router()

// 코스 목록: 누구나 본다
userCoursesRouter.get('/', async (_req, res) => {
  res.json(await listPublishedCourses())
})

// 코스 하나 + 강의계획서 + 목차(스텝·태스크 제목): 누구나. 없거나 초안이면 404.
userCoursesRouter.get('/:id', async (req, res) => {
  const detail = await getPublishedCourse(req.params.id)
  if (!detail) return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  res.json(detail)
})

// 태스크 하나(본문) + 이전·다음 태스크: 이 코스에 수강 승인된 수강생만.
// 로그인하지 않았으면 401, 코스가 공개가 아니거나 태스크가 그 코스에 없으면 404,
// 승인되지 않았으면(신청 안 함·승인 대기·반려) 403과 지금 수강 상태({ error, status })를 돌려준다.
userCoursesRouter.get('/:id/tasks/:taskId', requireUser, async (req, res) => {
  const user = res.locals.user as User
  const [detail, enrollment] = await Promise.all([
    getPublishedTask(req.params.id, req.params.taskId),
    getEnrollmentStatus(req.params.id, user.id),
  ])
  if (!detail) return void res.status(404).json({ error: '태스크를 찾을 수 없습니다.' })
  if (enrollment.status !== 'approved') {
    return void res.status(403).json({ error: '수강 승인을 받은 수강생만 볼 수 있습니다.', status: enrollment.status })
  }
  res.json(detail)
})

// 내 수강 상태: 로그인한 수강생만. 코스가 없거나 초안이면 404.
userCoursesRouter.get('/:id/enrollment', requireUser, async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course || course.status !== 'published') return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  const user = res.locals.user as User
  res.json(await getEnrollmentStatus(course.id, user.id))
})

// 수강신청: 로그인한 수강생이 이 코스를 신청한다. 관리자가 승인해야 수강생이 된다(그때까지 pending).
// 반려됐던 사람은 다시 신청할 수 있다. 이미 신청 중이거나 수강생이면 그대로 둔다. 코스가 없거나 초안이면 404.
userCoursesRouter.post('/:id/enrollment', requireUser, async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course || course.status !== 'published') return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  const user = res.locals.user as User
  res.json(await requestEnrollment(course.id, user.id))
})

// 공지 목록(본문 빼고): 누구나. 코스가 없거나 초안이면 404.
userCoursesRouter.get('/:id/notices', async (req, res) => {
  const course = await getCourse(req.params.id)
  if (!course || course.status !== 'published') return void res.status(404).json({ error: '코스를 찾을 수 없습니다.' })
  const notices: NoticeSummary[] = (await listNotices(course.id)).map(({ id, title, pinned, createdAt, updatedAt }) => ({
    id, title, pinned, createdAt, updatedAt,
  }))
  res.json(notices)
})

// 공지 하나: 누구나. 코스가 공개가 아니거나 공지가 그 코스의 것이 아니면 404.
userCoursesRouter.get('/:id/notices/:noticeId', async (req, res) => {
  const [course, notice] = await Promise.all([getCourse(req.params.id), getNotice(req.params.noticeId)])
  if (!course || course.status !== 'published' || !notice || notice.courseId !== course.id) {
    return void res.status(404).json({ error: '공지를 찾을 수 없습니다.' })
  }
  const detail: NoticeDetail = { course: { id: course.id, title: course.title }, notice }
  res.json(detail)
})
