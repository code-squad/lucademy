import { type DependencyList, useEffect, useState } from 'react'

/**
 * 비동기 함수를 실행하고 data / error 상태를 돌려준다.
 * deps가 바뀌면 다시 실행하고, 이전 요청의 늦은 응답은 무시한다.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    setData(null)
    setError(null)
    fn()
      .then((value) => { if (!ignore) setData(value) })
      .catch((e: Error) => { if (!ignore) setError(e.message) })
    return () => { ignore = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading: data === null && error === null }
}
