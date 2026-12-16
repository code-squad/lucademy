// 주소(pathname)를 보고 어떤 화면을 보여줄지 고른다. 새 페이지는 여기에 추가한다.
//   /             → 코스 목록
//   /courses/:id  → 코스 상세
import { CourseDetailPage } from '../pages/CourseDetailPage.tsx'
import { CourseListPage } from '../pages/CourseListPage.tsx'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'

export function route(pathname: string) {
  if (pathname === '/') return <CourseListPage />
  const match = pathname.match(/^\/courses\/([^/]+)\/?$/)
  if (match) return <CourseDetailPage id={decodeURIComponent(match[1])} />
  return <NotFoundPage />
}
