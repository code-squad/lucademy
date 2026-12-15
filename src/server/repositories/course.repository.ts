// 코스를 시트에서 읽고 쓴다. 시트의 문자열 값을 Course 타입으로 바꿔준다.
import { randomUUID } from 'node:crypto'
import { appendRow, readRows, type Row } from '../db/sheets.ts'
import type { Course, CourseStatus } from '../../shared/models/index.ts'
import { byOrder } from '../utils/index.ts'

const toCourse = (r: Row): Course => ({
  id: r.id,
  title: r.title,
  description: r.description,
  status: r.status === 'published' ? 'published' : 'draft',
  order: Number(r.order) || 0,
  createdAt: r.createdAt,
})

export async function listCourses(): Promise<Course[]> {
  return (await readRows('courses')).map(toCourse).sort(byOrder)
}

export async function getCourse(id: string): Promise<Course | null> {
  return (await listCourses()).find((c) => c.id === id) ?? null
}

export async function createCourse(input: {
  title: string
  description?: string
  status?: CourseStatus
}): Promise<Course> {
  const courses = await listCourses()
  const course: Course = {
    id: randomUUID(),
    title: input.title,
    description: input.description ?? '',
    status: input.status ?? 'draft',
    order: courses.length + 1,
    createdAt: new Date().toISOString(),
  }
  await appendRow('courses', { ...course })
  return course
}
