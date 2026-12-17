// 코스를 시트에서 읽고 쓴다. 시트의 문자열 값을 Course 타입으로 바꿔준다.
import { randomUUID } from 'node:crypto'
import { appendRow, readRows, updateRow, type Row } from '../db/sheets.ts'
import type { Course, CourseStatus, CourseUpdate } from '../../shared/models/index.ts'
import { byOrder } from '../utils/index.ts'

const toCourse = (r: Row): Course => ({
  id: r.id,
  title: r.title,
  description: r.description,
  status: r.status === 'published' ? 'published' : 'draft',
  order: Number(r.order) || 0,
  createdAt: r.createdAt,
  syllabus: r.syllabus,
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
    syllabus: '',
  }
  await appendRow('courses', { ...course })
  return course
}

/** 코스 정보를 바꾸고 바뀐 코스를 돌려준다. 없는 코스면 null. */
export async function updateCourse(id: string, update: CourseUpdate): Promise<Course | null> {
  const found = await updateRow('courses', id, { ...update })
  return found ? getCourse(id) : null
}
