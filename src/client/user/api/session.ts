import type { User } from '../../../shared/models/index.ts'
import { request } from '../../common/api/index.ts'

// 수강생 로그인 상태 (/api/session, 서버 routes/user/session.ts). 로그인 쿠키는 서버가 붙이고 지운다.
export const sessionApi = {
  /** 로그인한 수강생. 로그인하지 않았으면 user가 null */
  current: () => request<{ user: User | null }>('/session'),
  login: (loginId: string, password: string) =>
    request<{ user: User }>('/session', { method: 'POST', body: { loginId, password } }),
  logout: () => request<void>('/session', { method: 'DELETE' }),
  /** 내 비밀번호 바꾸기. 지금 비밀번호가 틀리면 오류를 던진다. 다른 기기의 로그인은 풀린다. */
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/session/password', { method: 'PUT', body: { currentPassword, newPassword } }),
}
