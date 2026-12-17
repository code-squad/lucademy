// 수강 등록을 시트에서 읽고 쓴다. 등록·취소는 여러 명을 한 번의 요청으로 처리한다(시트 쓰기 횟수 제한).
import { randomUUID } from 'node:crypto'
import { appendRows, deleteRows, readRows, type Row } from '../db/sheets.ts'
import type { EnrolledUser, Enrollment, EnrollmentChange } from '../../shared/models/index.ts'
import { listUsers } from './user.repository.ts'

const toEnrollment = (r: Row): Enrollment => ({ id: r.id, courseId: r.courseId, userId: r.userId, createdAt: r.createdAt })

async function enrollmentsOf(courseId: string): Promise<Enrollment[]> {
  return (await readRows('enrollments')).map(toEnrollment).filter((e) => e.courseId === courseId)
}

/** 코스의 수강생 목록(계정 정보 포함). 지워진 계정의 등록은 건너뛴다. */
export async function listEnrolledUsers(courseId: string): Promise<EnrolledUser[]> {
  const [enrollments, users] = await Promise.all([enrollmentsOf(courseId), listUsers()])
  const byId = new Map(users.map((u) => [u.id, u]))
  return enrollments.flatMap((e) => {
    const user = byId.get(e.userId)
    return user ? [{ user, enrolledAt: e.createdAt }] : []
  })
}

/** 여러 수강생을 코스에 등록한다. 이미 등록된 사람은 건너뛴다. */
export async function enrollUsers(courseId: string, userIds: string[]): Promise<EnrollmentChange> {
  const already = new Set((await enrollmentsOf(courseId)).map((e) => e.userId))
  const fresh = [...new Set(userIds)].filter((id) => !already.has(id))
  const now = new Date().toISOString()
  await appendRows('enrollments', fresh.map((userId) => ({ id: randomUUID(), courseId, userId, createdAt: now })))
  return { changed: fresh.length, skipped: userIds.length - fresh.length }
}

/** 여러 수강생의 등록을 코스에서 뺀다. 등록돼 있지 않던 사람은 건너뛴다. */
export async function unenrollUsers(courseId: string, userIds: string[]): Promise<EnrollmentChange> {
  const ids = new Set(userIds)
  const targets = (await enrollmentsOf(courseId)).filter((e) => ids.has(e.userId)).map((e) => e.id)
  const removed = targets.length === 0 ? [] : await deleteRows('enrollments', new Set(targets))
  return { changed: removed.length, skipped: userIds.length - removed.length }
}

/** 수강생 계정을 지울 때 그 사람의 등록도 모두 지운다 */
export async function deleteEnrollmentsOfUsers(userIds: string[]): Promise<void> {
  const ids = new Set(userIds)
  const targets = (await readRows('enrollments')).filter((r) => ids.has(r.userId)).map((r) => r.id)
  if (targets.length > 0) await deleteRows('enrollments', new Set(targets))
}
