// 관리자 화면의 서버 요청. 주소는 모두 /api/admin 아래이고(서버 routes/admin/),
// 401(로그인 필요)을 받으면 관리자 로그인 화면으로 보낸다. 로그인한 뒤 지금 화면으로 돌아온다.
import { request } from '../../common/api/index.ts'
import { adminLoginPath, isAdminLoginPage } from '../utils/index.ts'

function toLogin() {
  const { pathname, search } = window.location
  if (!isAdminLoginPage(pathname)) window.location.assign(adminLoginPath(pathname + search))
}

export function adminRequest<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  return request<T>(`/admin${path}`, { ...options, onUnauthorized: toLogin })
}
