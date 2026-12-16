import { type DependencyList, useEffect, useState } from 'react'

/**
 * 비동기 함수를 실행하고 data / error 상태를 돌려준다.
 * deps가 바뀌면 다시 실행하고, 이전 요청의 늦은 응답은 무시한다.
 * rawError: 던져진 오류 그대로 (예: RequestError의 status로 404를 나눠 보여줄 때).
 * setData: 저장 뒤 서버가 돌려준 새 값으로 바꿀 때 쓴다(다시 불러오지 않아도 된다).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null)
  const [rawError, setRawError] = useState<unknown>(null)

  useEffect(() => {
    let ignore = false
    setData(null)
    setRawError(null)
    fn()
      .then((value) => { if (!ignore) setData(value) })
      .catch((e: unknown) => { if (!ignore) setRawError(e ?? new Error('알 수 없는 오류')) })
    return () => { ignore = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const error = rawError === null ? null : rawError instanceof Error ? rawError.message : String(rawError)
  return { data, setData, error, rawError, loading: data === null && error === null }
}

/** useAsync가 돌려주는 값. 불러온 결과를 다른 컴포넌트에 그대로 넘길 때 쓴다. */
export type AsyncState<T> = ReturnType<typeof useAsync<T>>
