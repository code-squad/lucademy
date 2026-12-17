// /api/courses — 사용자 화면의 코스. 공개한 코스만 내보낸다.
// 코스 정보·목차·강의계획서·공지는 누구나 보고, 태스크 본문만 로그인한 수강생이 본다.
import { Router } from 'express'
import { requireUser } from '../../middlewares/require-user.ts'
import type { NoticeDetail, NoticeSummary } from '../../../shared/models/index.ts'
import { getCourse, getNotice, getPublishedCourse, getPublishedTask, listNotices, listPublishedCourses } from '../../repositories/index.ts'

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

// 태스크 하나(본문) + 이전·다음 태스크: 로그인한 수강생만. 코스가 공개가 아니거나 태스크가 그 코스에 없으면 404.
userCoursesRouter.get('/:id/tasks/:taskId', requireUser, async (req, res) => {
  const detail = await getPublishedTask(req.params.id, req.params.taskId)
  if (!detail) return void res.status(404).json({ error: '태스크를 찾을 수 없습니다.' })
  res.json(detail)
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
