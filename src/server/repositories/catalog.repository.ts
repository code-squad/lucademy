// 사용자 화면에 보여줄 코스 목록(카탈로그). 공개한 코스만 내보낸다.
import { readRows } from '../db/sheets.ts'
import type { CourseDetail, CourseSummary, TaskDetail } from '../../shared/models/index.ts'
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

/** 공개 코스 하나와 그 강의계획서·목차(스텝·태스크 제목). 없거나 초안이면 null. */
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
    syllabus: course.syllabus,
    steps: outline.map((s) => ({ id: s.id, title: s.title, tasks: s.tasks.map((t) => ({ id: t.id, title: t.title })) })),
  }
}

/**
 * 공개 코스 안의 태스크 하나(본문 포함)와 목차 안의 위치, 이전·다음 태스크.
 * 코스가 없거나 초안이거나, 태스크가 그 코스에 없으면 null.
 */
export async function getPublishedTask(courseId: string, taskId: string): Promise<TaskDetail | null> {
  const course = await getCourse(courseId)
  if (!course || course.status !== 'published') return null
  const outline = await getOutline(courseId)

  // 목차 순서대로 모든 태스크를 한 줄로 펼쳐서 위치와 이전·다음을 찾는다
  const flat = outline.flatMap((step, i) =>
    step.tasks.map((task, j) => ({ step, stepNumber: i + 1, task, number: `${i + 1}.${j + 1}` })),
  )
  const at = flat.findIndex((x) => x.task.id === taskId)
  if (at === -1) return null
  const { step, stepNumber, task, number } = flat[at]
  const ref = (x: (typeof flat)[number] | undefined) => (x ? { id: x.task.id, title: x.task.title } : null)

  return {
    course: { id: course.id, title: course.title },
    step: { id: step.id, title: step.title, number: stepNumber },
    task: { id: task.id, title: task.title, content: task.content, number },
    prev: ref(flat[at - 1]),
    next: ref(flat[at + 1]),
  }
}
