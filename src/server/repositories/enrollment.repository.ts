// 수강 신청·등록을 시트에서 읽고 쓴다. 여러 명을 다룰 때는 한 번의 요청으로 처리한다(시트 쓰기 횟수 제한).
// 상태 칸(status)이 비어 있는 줄은 승인 단계가 생기기 전에 관리자가 등록한 것이라 수강생(approved)으로 본다.
import { randomUUID } from 'node:crypto'
import { appendRows, deleteRows, readRows, type Row, updateCells } from '../db/sheets.ts'
import type { EnrolledUser, Enrollment, EnrollmentChange, EnrollmentState, EnrollmentStatus } from '../../shared/models/index.ts'
import { listUsers } from './user.repository.ts'

const STATES: EnrollmentState[] = ['pending', 'approved', 'rejected']
const toState = (v: string): EnrollmentState => (STATES.includes(v as EnrollmentState) ? (v as EnrollmentState) : 'approved')
const toEnrollment = (r: Row): Enrollment => ({
  id: r.id, courseId: r.courseId, userId: r.userId, status: toState(r.status), createdAt: r.createdAt, decidedAt: r.decidedAt ?? '',
})

async function enrollmentsOf(courseId: string): Promise<Enrollment[]> {
  return (await readRows('enrollments')).map(toEnrollment).filter((e) => e.courseId === courseId)
}

/** 코스의 신청자·수강생·반려된 사람 모두(계정 정보 포함). 지워진 계정의 줄은 건너뛴다. */
export async function listEnrolledUsers(courseId: string): Promise<EnrolledUser[]> {
  const [enrollments, users] = await Promise.all([enrollmentsOf(courseId), listUsers()])
  const byId = new Map(users.map((u) => [u.id, u]))
  return enrollments.flatMap((e) => {
    const user = byId.get(e.userId)
    return user ? [{ user, status: e.status, createdAt: e.createdAt, decidedAt: e.decidedAt }] : []
  })
}

/**
 * 관리자가 여러 수강생을 바로 수강생으로 등록한다.
 * 신청 중이거나 반려된 사람은 승인으로 바꾸고, 줄이 없는 사람은 새로 넣는다. 이미 수강생이면 건너뛴다.
 */
export async function enrollUsers(courseId: string, userIds: string[]): Promise<EnrollmentChange> {
  const ids = [...new Set(userIds)]
  const byUser = new Map((await enrollmentsOf(courseId)).map((e) => [e.userId, e]))
  const now = new Date().toISOString()
  const updates = new Map<string, Record<string, string>>()
  const fresh: Record<string, string>[] = []
  for (const userId of ids) {
    const e = byUser.get(userId)
    if (!e) fresh.push({ id: randomUUID(), courseId, userId, status: 'approved', createdAt: now, decidedAt: now })
    else if (e.status !== 'approved') updates.set(e.id, { status: 'approved', decidedAt: now })
  }
  if (updates.size > 0) await updateCells('enrollments', updates)
  if (fresh.length > 0) await appendRows('enrollments', fresh)
  const changed = updates.size + fresh.length
  return { changed, skipped: userIds.length - changed }
}

/** 신청 중(pending)인 사람들을 승인하거나 반려한다. 신청 중이 아닌 사람은 건너뛴다. */
export async function decideEnrollments(
  courseId: string, userIds: string[], to: 'approved' | 'rejected',
): Promise<EnrollmentChange> {
  const ids = new Set(userIds)
  const now = new Date().toISOString()
  const targets = (await enrollmentsOf(courseId)).filter((e) => ids.has(e.userId) && e.status === 'pending')
  if (targets.length > 0) {
    await updateCells('enrollments', new Map(targets.map((e) => [e.id, { status: to, decidedAt: now }])))
  }
  return { changed: targets.length, skipped: userIds.length - targets.length }
}

/** 수강생(approved)의 수강을 취소한다(줄을 지운다). 수강생이 아닌 사람은 건너뛴다. */
export async function unenrollUsers(courseId: string, userIds: string[]): Promise<EnrollmentChange> {
  const ids = new Set(userIds)
  const targets = (await enrollmentsOf(courseId)).filter((e) => ids.has(e.userId) && e.status === 'approved').map((e) => e.id)
  const removed = targets.length === 0 ? [] : await deleteRows('enrollments', new Set(targets))
  return { changed: removed.length, skipped: userIds.length - removed.length }
}

/** 이 수강생의 이 코스 수강 상태 */
export async function getEnrollmentStatus(courseId: string, userId: string): Promise<EnrollmentStatus> {
  const e = (await enrollmentsOf(courseId)).find((x) => x.userId === userId)
  return { status: e?.status ?? 'none' }
}

/**
 * 수강생이 수강신청한다. 처음이면 신청 중 줄을 넣고, 반려됐던 사람은 다시 신청 중으로 돌린다(신청한 때도 새로).
 * 이미 신청 중이거나 수강생이면 그대로 둔다.
 */
export async function requestEnrollment(courseId: string, userId: string): Promise<EnrollmentStatus> {
  const e = (await enrollmentsOf(courseId)).find((x) => x.userId === userId)
  const now = new Date().toISOString()
  if (!e) {
    await appendRows('enrollments', [{ id: randomUUID(), courseId, userId, status: 'pending', createdAt: now, decidedAt: '' }])
    return { status: 'pending' }
  }
  if (e.status === 'rejected') {
    await updateCells('enrollments', new Map([[e.id, { status: 'pending', createdAt: now, decidedAt: '' }]]))
    return { status: 'pending' }
  }
  return { status: e.status }
}

/** 수강생 계정을 지울 때 그 사람의 수강 줄도 모두 지운다 */
export async function deleteEnrollmentsOfUsers(userIds: string[]): Promise<void> {
  const ids = new Set(userIds)
  const targets = (await readRows('enrollments')).filter((r) => ids.has(r.userId)).map((r) => r.id)
  if (targets.length > 0) await deleteRows('enrollments', new Set(targets))
}
