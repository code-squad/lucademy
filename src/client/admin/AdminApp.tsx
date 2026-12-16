// 관리자 화면(/a...)의 시작점. 로그인 화면은 틀 없이 보여주고, 나머지는 로그인했는지 먼저 확인한다.
// 로그인하지 않았으면 adminRequest가 로그인 화면으로 보낸다.
// 확인하는 동안에는 아무것도 그리지 않아, 로그인 전에 관리자 화면이 잠깐 보이는 일이 없다.
import { useAsync } from '../common/hooks/index.ts'
import { adminApi } from './api/index.ts'
import { Layout } from './components/index.ts'
import { AdminLoginPage } from './pages/AdminLoginPage.tsx'
import { route } from './router.tsx'
import { isAdminLoginPage } from './utils/index.ts'

export function AdminApp({ pathname }: { pathname: string }) {
  if (isAdminLoginPage(pathname)) return <AdminLoginPage />
  return <SignedInAdmin pathname={pathname} />
}

function SignedInAdmin({ pathname }: { pathname: string }) {
  const { data: admin, error } = useAsync(adminApi.session, [])

  if (error) {
    return <p role="alert" className="p-10 text-destructive">관리자 정보를 확인하지 못했어요. ({error})</p>
  }
  if (!admin) return null
  return <Layout adminId={admin.id}>{route(pathname)}</Layout>
}
