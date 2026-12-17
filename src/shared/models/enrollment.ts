import type { User } from './user.ts'

/** 수강 등록 한 건: 이 수강생(userId)이 이 코스(courseId)를 듣는다. 같은 코스에 같은 사람은 한 번만 있다. */
export interface Enrollment {
  id: string
  courseId: string
  userId: string
  /** 등록한 때 */
  createdAt: string
}

/** 관리자 화면의 코스 수강생 한 명: 계정 정보 + 등록한 때 */
export interface EnrolledUser {
  user: User
  enrolledAt: string
}

/** 수강 등록·취소 요청 결과 */
export interface EnrollmentChange {
  /** 새로 등록했거나(등록) 뺀(취소) 인원 */
  changed: number
  /** 이미 등록돼 있었거나(등록) 원래 없었던(취소) 인원. 건너뛴다. */
  skipped: number
}

/** 한 번에 등록·취소할 수 있는 최대 인원 (수강생 계정을 한 번에 만드는 인원과 같다) */
export const MAX_ENROLLMENTS_PER_REQUEST = 300
