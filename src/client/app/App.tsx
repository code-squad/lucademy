import { adminApi } from '../api/index.ts'
import { Layout } from '../components/index.ts'
import { useAsync } from '../hooks/index.ts'
import { AdminLoginPage } from '../pages/AdminLoginPage.tsx'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'
import { adminHomePath, isAdminLoginPage, isAdminPath } from '../utils/index.ts'
import { route } from './router.tsx'

export function App() {
  const { pathname } = window.location

  if (isAdminLoginPage(pathname)) return <AdminLoginPage />
  if (isAdminPath(pathname)) return <AdminApp pathname={pathname} />

  // 사용자 화면은 아직 없다. 그동안 첫 화면(/)은 관리자 화면으로 보낸다.
  if (pathname === '/') {
    window.location.replace(adminHomePath())
    return null
  }
  return <NotFoundPage />
}

// 관리자 화면: 로그인했는지 먼저 확인한다. 로그인하지 않았으면 request가 로그인 화면으로 보낸다.
// 확인하는 동안에는 아무것도 그리지 않아, 로그인 전에 관리자 화면이 잠깐 보이는 일이 없다.
function AdminApp({ pathname }: { pathname: string }) {
  const { data: admin, error } = useAsync(adminApi.session, [])

  if (error) {
    return <p role="alert" className="p-10 text-destructive">관리자 정보를 확인하지 못했어요. ({error})</p>
  }
  if (!admin) return null
  return <Layout adminId={admin.id}>{route(pathname)}</Layout>
}
