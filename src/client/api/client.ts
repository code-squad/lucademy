// 모든 서버 요청이 거치는 공통 함수. 주소는 항상 /api/... 상대 경로로 쓴다.
// body를 넘기면 JSON으로 보낸다. 서버가 { error }로 답하면 그 문구로 오류를 던진다.
export async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? `요청 실패 (${res.status})`)
  return body as T
}
