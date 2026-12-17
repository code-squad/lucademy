import type { EnrolledUser, EnrollmentChange } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

const path = (courseId: string) => `/courses/${encodeURIComponent(courseId)}/enrollments`

export const enrollmentsApi = {
  /** 코스의 신청자·수강생·반려된 사람 모두 (status로 나눈다) */
  list: (courseId: string) => request<EnrolledUser[]>(path(courseId)),
  /** 여러 사람을 바로 수강생으로 등록한다. 신청 중·반려된 사람은 승인으로 바뀐다. */
  enroll: (courseId: string, userIds: string[]) =>
    request<EnrollmentChange>(path(courseId), { method: 'POST', body: { userIds } }),
  /** 신청 중인 사람들을 승인한다(수강생이 된다) */
  approve: (courseId: string, userIds: string[]) =>
    request<EnrollmentChange>(`${path(courseId)}/approve`, { method: 'POST', body: { userIds } }),
  /** 신청 중인 사람들을 반려한다 */
  reject: (courseId: string, userIds: string[]) =>
    request<EnrollmentChange>(`${path(courseId)}/reject`, { method: 'POST', body: { userIds } }),
  /** 수강생의 수강을 취소한다(계정은 그대로) */
  unenroll: (courseId: string, userIds: string[]) =>
    request<EnrollmentChange>(path(courseId), { method: 'DELETE', body: { userIds } }),
}
