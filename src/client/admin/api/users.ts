import type { User, UserCreate } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

export const usersApi = {
  list: () => request<User[]>('/users'),
  /** 여러 명을 한 번에 만든다. 하나라도 문제가 있으면 아무도 만들지 않고 오류를 던진다. */
  create: (users: UserCreate[]) => request<User[]>('/users', { method: 'POST', body: { users } }),
  /** 여러 명의 비밀번호를 새로 정한다 (새 비밀번호는 화면에서 만든다) */
  resetPasswords: (users: { id: string; password: string }[]) =>
    request<{ updated: number }>('/users/passwords', { method: 'POST', body: { users } }),
  /** 여러 명을 지운다 */
  remove: (ids: string[]) => request<{ deleted: number }>('/users', { method: 'DELETE', body: { ids } }),
}
