import { type DependencyList, useEffect, useState } from 'react'

/**
 * 비동기 함수를 실행하고 data / error 상태를 돌려준다.
 * deps가 바뀌면 다시 실행하고, 이전 요청의 늦은 응답은 무시한다.
 * setData: 저장 뒤 서버가 돌려준 새 값으로 바꿀 때 쓴다(다시 불러오지 않아도 된다).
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

  return { data, setData, error, loading: data === null && error === null }
}

/** useAsync가 돌려주는 값. 불러온 결과를 다른 컴포넌트에 그대로 넘길 때 쓴다. */
export type AsyncState<T> = ReturnType<typeof useAsync<T>>
