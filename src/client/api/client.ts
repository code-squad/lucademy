// 모든 서버 요청이 거치는 공통 함수. 주소는 항상 /api/... 상대 경로로 쓴다.
export async function request<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`)
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? `요청 실패 (${res.status})`)
  return body as T
}
