// 사용자 화면(/a 로 시작하지 않는 모든 주소)의 시작점. 주소를 보고 화면을 고른다. 새 페이지는 여기에 추가한다.
// user/pages/ 폴더는 주소와 같은 모양으로 둔다.
//   /        → pages/HomePage  (공개 코스 목록)
//   /login   → pages/LoginPage (틀 없이 가운데 상자만)
import { NotFoundPage } from '../common/pages/NotFoundPage.tsx'
import { UserLayout } from './components/index.ts'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { homePath, isLoginPage } from './utils/index.ts'

export function UserApp({ pathname }: { pathname: string }) {
  if (isLoginPage(pathname)) return <LoginPage />
  return <UserLayout>{route(pathname)}</UserLayout>
}

function route(pathname: string) {
  if (pathname === homePath()) return <HomePage />
  return <NotFoundPage homeHref={homePath()} homeLabel="코스 목록" />
}
