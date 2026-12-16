// 주소의 앞자리로 관리자 화면(/a...)과 사용자 화면(그 밖)을 나눈다.
// 폴더도 같이 나눈다: admin/ 관리자 전용, user/ 사용자 전용, common/ 두 화면이 함께 쓰는 것.
// 각 화면의 주소 표와 틀은 admin/AdminApp.tsx, user/UserApp.tsx에 있다.
import { AdminApp } from './admin/AdminApp.tsx'
import { isAdminPath } from './admin/utils/index.ts'
import { UserApp } from './user/UserApp.tsx'

export function App() {
  const { pathname } = window.location
  return isAdminPath(pathname) ? <AdminApp pathname={pathname} /> : <UserApp pathname={pathname} />
}
