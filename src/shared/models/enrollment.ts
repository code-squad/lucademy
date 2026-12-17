import type { User } from './user.ts'

/**
 * 수강 상태
 *   pending  수강생이 신청했고 관리자의 승인을 기다린다
 *   approved 수강생 (관리자가 승인했거나 직접 등록했다)
 *   rejected 관리자가 반려했다 (수강생은 다시 신청할 수 있다)
 */
export type EnrollmentState = 'pending' | 'approved' | 'rejected'

/** 수강 한 건: 이 수강생(userId)과 이 코스(courseId)의 관계. 같은 코스에 같은 사람은 한 줄만 있다. */
export interface Enrollment {
  id: string
  courseId: string
  userId: string
  status: EnrollmentState
  /** 신청한 때 (관리자가 직접 등록했으면 등록한 때) */
  createdAt: string
  /** 승인·반려한 때. 아직 대기 중이면 '' */
  decidedAt: string
}

/** 관리자 화면의 코스 수강생·신청자 한 명: 계정 정보 + 수강 상태 */
export interface EnrolledUser {
  user: User
  status: EnrollmentState
  createdAt: string
  decidedAt: string
}

/** 등록·승인·반려·취소 요청 결과 */
export interface EnrollmentChange {
  /** 실제로 바뀐 인원 */
  changed: number
  /** 이미 그 상태였거나 대상이 아니라서 건너뛴 인원 */
  skipped: number
}

/** 수강생 화면: 로그인한 수강생의 이 코스 수강 상태. 신청한 적이 없으면 'none' */
export interface EnrollmentStatus {
  status: EnrollmentState | 'none'
}

/** 한 번에 등록·승인·반려·취소할 수 있는 최대 인원 (수강생 계정을 한 번에 만드는 인원과 같다) */
export const MAX_ENROLLMENTS_PER_REQUEST = 300
