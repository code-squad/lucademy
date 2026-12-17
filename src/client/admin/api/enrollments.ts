import type { EnrolledUser, EnrollmentChange } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

const path = (courseId: string) => `/courses/${encodeURIComponent(courseId)}/enrollments`

export const enrollmentsApi = {
  /** 코스의 수강생 목록 */
  list: (courseId: string) => request<EnrolledUser[]>(path(courseId)),
  /** 여러 수강생을 코스에 등록한다. 이미 등록된 사람은 건너뛴다. */
  enroll: (courseId: string, userIds: string[]) =>
    request<EnrollmentChange>(path(courseId), { method: 'POST', body: { userIds } }),
  /** 여러 수강생의 수강을 취소한다(계정은 그대로). */
  unenroll: (courseId: string, userIds: string[]) =>
    request<EnrollmentChange>(path(courseId), { method: 'DELETE', body: { userIds } }),
}
