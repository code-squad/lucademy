import { type DependencyList, useEffect } from 'react'
import type { Viewer } from '../UserApp.tsx'
import { RequestError } from '../../common/api/index.ts'
import { useAsync } from '../../common/hooks/index.ts'
import { loginPath } from '../utils/index.ts'

/**
 * 로그인한 수강생만 보는 화면의 데이터 불러오기.
 * - 로그인을 확인한 뒤에만 부른다(확인 전에 부르면 401이 난다).
 * - 로그인하지 않았거나 그사이 로그인이 풀렸으면(401) 로그인 화면으로 보내고, 로그인한 뒤 지금 화면으로 돌아온다.
 * - notFound: 서버가 404로 답했는지 (없거나 비공개인 코스·태스크)
 * - forbidden: 서버가 403으로 답했는지 (로그인은 했지만 수강 승인을 받지 않은 코스의 태스크)
 */
export function useLearnerAsync<T>(viewer: Viewer, fn: () => Promise<T>, deps: DependencyList) {
  const state = useAsync<T>(() => (viewer ? fn() : new Promise<T>(() => {})), [...deps, !!viewer])
  const status = state.rawError instanceof RequestError ? state.rawError.status : null

  useEffect(() => {
    if (viewer === null || status === 401) window.location.replace(loginPath(window.location.pathname))
  }, [viewer, status])

  return { ...state, notFound: status === 404, forbidden: status === 403 }
}
