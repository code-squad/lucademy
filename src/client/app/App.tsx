import { Layout } from '../components/index.ts'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'
import { adminHomePath } from '../utils/index.ts'
import { isAdminPath, route } from './router.tsx'

export function App() {
  const { pathname } = window.location

  if (isAdminPath(pathname)) return <Layout>{route(pathname)}</Layout>

  // 사용자 화면은 아직 없다. 그동안 첫 화면(/)은 관리자 화면으로 보낸다.
  if (pathname === '/') {
    window.location.replace(adminHomePath())
    return null
  }
  return <Layout><NotFoundPage /></Layout>
}
