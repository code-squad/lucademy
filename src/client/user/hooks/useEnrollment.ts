import type { EnrollmentStatus } from '../../../shared/models/index.ts'
import type { Viewer } from '../UserApp.tsx'
import { catalogApi } from '../api/index.ts'
import { useAsync } from '../../common/hooks/index.ts'

/**
 * 이 코스의 내 수강 상태. 코스 화면의 수강신청 버튼·목차의 태스크 잠금이 함께 쓴다.
 * data: 로그인 안 함이면 null, 로그인했으면 { status }. 로그인 확인 중이거나 불러오는 중이면 loading.
 * 신청한 뒤에는 setData로 서버가 돌려준 새 상태를 넣는다.
 */
export function useEnrollment(courseId: string, viewer: Viewer) {
  const who = viewer === undefined ? 'checking' : viewer === null ? 'guest' : viewer.id
  return useAsync<EnrollmentStatus | null>(
    () => (viewer === undefined ? new Promise(() => {}) : viewer === null ? Promise.resolve(null) : catalogApi.enrollment(courseId)),
    [courseId, who],
  )
}
