import { request } from './client.ts'

/** 관리자 로그인 상태. 로그인 쿠키는 서버가 붙이고 지우므로 화면은 결과만 받는다. */
export const adminApi = {
  /** 로그인되어 있으면 관리자 아이디, 아니면 401 오류 */
  session: () => request<{ id: string }>('/admin/session'),
  login: (id: string, password: string) =>
    request<{ id: string }>('/admin/session', { method: 'POST', body: { id, password } }),
  logout: () => request<void>('/admin/session', { method: 'DELETE' }),
}
