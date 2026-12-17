import type { DependencyList } from 'react'
import { RequestError } from '../../common/api/index.ts'
import { useAsync } from '../../common/hooks/index.ts'

/**
 * 로그인 없이 보는 화면(코스·강의계획서·공지)의 데이터 불러오기.
 * notFound: 서버가 404로 답했는지 (없거나 비공개인 코스·공지)
 * 로그인이 필요한 화면(태스크)은 useLearnerAsync를 쓴다.
 */
export function useCatalogAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const state = useAsync<T>(fn, deps)
  const status = state.rawError instanceof RequestError ? state.rawError.status : null
  return { ...state, notFound: status === 404 }
}
