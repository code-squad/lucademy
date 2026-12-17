import type { CourseDetail, CourseSummary, EnrollmentStatus, NoticeDetail, NoticeSummary, TaskDetail } from '../../../shared/models/index.ts'
import { request } from '../../common/api/index.ts'

// 사용자 화면의 코스 API (/api/courses, 서버 routes/user/). 코스·공지는 로그인 없이, 태스크·수강신청은 로그인해야 한다.
export const catalogApi = {
  /** 공개한 코스 목록 (관리자가 정한 순서) */
  list: () => request<CourseSummary[]>('/courses'),
  /** 코스 하나 + 목차(스텝·태스크 제목). 누구나, 없거나 비공개면 404 */
  get: (id: string) => request<CourseDetail>(`/courses/${encodeURIComponent(id)}`),
  /** 태스크 하나(본문) + 이전·다음 태스크. 로그인한 수강생만, 없으면 404 */
  task: (courseId: string, taskId: string) =>
    request<TaskDetail>(`/courses/${encodeURIComponent(courseId)}/tasks/${encodeURIComponent(taskId)}`),
  /** 내 수강 상태(none·pending·approved·rejected). 로그인한 수강생만(아니면 401) */
  enrollment: (courseId: string) => request<EnrollmentStatus>(`/courses/${encodeURIComponent(courseId)}/enrollment`),
  /** 수강신청: 승인 대기(pending)가 된다. 반려됐으면 다시 신청. 로그인한 수강생만 */
  enroll: (courseId: string) =>
    request<EnrollmentStatus>(`/courses/${encodeURIComponent(courseId)}/enrollment`, { method: 'POST' }),
  /** 공지 목록(본문 빼고). 고정 먼저, 최근 것부터. 누구나, 코스가 없으면 404 */
  notices: (courseId: string) => request<NoticeSummary[]>(`/courses/${encodeURIComponent(courseId)}/notices`),
  /** 공지 하나. 누구나, 없으면 404 */
  notice: (courseId: string, noticeId: string) =>
    request<NoticeDetail>(`/courses/${encodeURIComponent(courseId)}/notices/${encodeURIComponent(noticeId)}`),
}
