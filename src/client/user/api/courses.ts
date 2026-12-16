import type { CourseSummary } from '../../../shared/models/index.ts'
import { request } from '../../common/api/index.ts'

// 사용자 화면의 코스 API (/api/courses, 서버 routes/public/). 로그인 없이 볼 수 있다.
export const catalogApi = {
  /** 공개한 코스 목록 (관리자가 정한 순서) */
  list: () => request<CourseSummary[]>('/courses'),
}
