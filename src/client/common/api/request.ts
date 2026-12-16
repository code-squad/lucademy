// 모든 서버 요청이 거치는 공통 함수(관리자·사용자 화면 공용). 주소는 /api 뒤의 경로로 쓴다.
// body를 넘기면 JSON으로 보낸다. 서버가 { error }로 답하면 그 문구로 오류를 던진다.
// 실패하면 RequestError를 던진다. status로 404(없음) 같은 경우를 나눠 보여줄 수 있다.
// onUnauthorized: 401(로그인 필요)을 받았을 때 할 일. 화면마다 로그인 화면이 달라서 각자 넘긴다.
export class RequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

export async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; onUnauthorized?: () => void } = {},
): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
  if (res.status === 401) options.onUnauthorized?.()
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new RequestError(body?.error ?? `요청 실패 (${res.status})`, res.status)
  return body as T
}
