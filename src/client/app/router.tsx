// 주소(pathname)를 보고 어떤 화면을 보여줄지 고른다. 새 페이지는 여기에 추가한다.
//   /             → 코스 목록
//   /courses/:id  → 코스 상세
//   /courses/:id/steps/:stepId/edit  → 스텝 수정
//   /courses/:id/tasks/:taskId/edit  → 태스크 수정
import { ContentEditPage } from '../pages/ContentEditPage.tsx'
import { CourseDetailPage } from '../pages/CourseDetailPage.tsx'
import { CourseListPage } from '../pages/CourseListPage.tsx'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'

export function route(pathname: string) {
  if (pathname === '/') return <CourseListPage />
  const match = pathname.match(/^\/courses\/([^/]+)\/?$/)
  if (match) return <CourseDetailPage id={decodeURIComponent(match[1])} />
  const edit = pathname.match(/^\/courses\/([^/]+)\/(step|task)s\/([^/]+)\/edit\/?$/)
  if (edit) {
    return (
      <ContentEditPage
        courseId={decodeURIComponent(edit[1])}
        type={edit[2] as 'step' | 'task'}
        id={decodeURIComponent(edit[3])}
      />
    )
  }
  return <NotFoundPage />
}
