// 사용자 화면에 보여줄 코스 목록(카탈로그). 공개한 코스만 내보낸다.
import { readRows } from '../db/sheets.ts'
import type { CourseDetail, CourseSummary } from '../../shared/models/index.ts'
import { getCourse, listCourses } from './course.repository.ts'
import { getOutline } from './outline.repository.ts'

/** 공개 코스 목록(관리자가 정한 순서) + 코스마다 스텝·태스크 수. 시트는 표마다 한 번씩만 읽는다. */
export async function listPublishedCourses(): Promise<CourseSummary[]> {
  const [courses, steps, tasks] = await Promise.all([listCourses(), readRows('steps'), readRows('tasks')])
  const courseOfStep = new Map(steps.map((s) => [s.id, s.courseId]))
  const stepCount = new Map<string, number>()
  const taskCount = new Map<string, number>()
  for (const s of steps) stepCount.set(s.courseId, (stepCount.get(s.courseId) ?? 0) + 1)
  for (const t of tasks) {
    const courseId = courseOfStep.get(t.stepId)
    if (courseId) taskCount.set(courseId, (taskCount.get(courseId) ?? 0) + 1)
  }

  return courses
    .filter((c) => c.status === 'published')
    .map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      stepCount: stepCount.get(c.id) ?? 0,
      taskCount: taskCount.get(c.id) ?? 0,
    }))
}

/** 공개 코스 하나와 그 목차(스텝·태스크 제목). 없거나 초안이면 null. */
export async function getPublishedCourse(id: string): Promise<CourseDetail | null> {
  const course = await getCourse(id)
  if (!course || course.status !== 'published') return null
  const outline = await getOutline(id)
  return {
    course: {
      id: course.id,
      title: course.title,
      description: course.description,
      stepCount: outline.length,
      taskCount: outline.reduce((n, s) => n + s.tasks.length, 0),
    },
    steps: outline.map((s) => ({ id: s.id, title: s.title, tasks: s.tasks.map((t) => ({ id: t.id, title: t.title })) })),
  }
}
