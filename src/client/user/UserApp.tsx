// 사용자 화면(/a 로 시작하지 않는 모든 주소)의 시작점. 로그인 상태를 한 번 확인하고, 주소를 보고 화면을 고른다.
// 새 페이지는 여기에 추가한다. user/pages/ 폴더는 주소와 같은 모양으로 둔다.
//   /                 → pages/HomePage    (공개 코스 목록. 누구나)
//   /login            → pages/LoginPage   (틀 없이 가운데 상자만)
//   /courses/:courseId                → pages/courses/CoursePage (목차 탭: 스텝·태스크 목록. 로그인한 수강생만)
//   /courses/:courseId/syllabus       → pages/courses/CoursePage (강의계획서 탭. 로그인한 수강생만)
//   /courses/:courseId/notices        → pages/courses/CoursePage (공지사항 탭. 로그인한 수강생만)
//   /courses/:courseId/notices/:noticeId → pages/courses/NoticePage (공지 하나. 로그인한 수강생만)
//   /courses/:courseId/tasks/:taskId  → pages/courses/TaskPage   (태스크 본문. 로그인한 수강생만)
import type { User } from '../../shared/models/index.ts'
import { useAsync } from '../common/hooks/index.ts'
import { NotFoundPage } from '../common/pages/NotFoundPage.tsx'
import { sessionApi } from './api/index.ts'
import { UserLayout } from './components/index.ts'
import { CoursePage } from './pages/courses/CoursePage.tsx'
import { NoticePage } from './pages/courses/NoticePage.tsx'
import { TaskPage } from './pages/courses/TaskPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { homePath, isLoginPage, matchLearnPath } from './utils/index.ts'

/** 로그인한 수강생. 확인하는 중이면 undefined, 로그인하지 않았으면 null */
export type Viewer = User | null | undefined

export function UserApp({ pathname }: { pathname: string }) {
  const session = useAsync(sessionApi.current, [])
  // 로그인 상태를 확인하지 못해도(서버 오류) 코스 목록은 볼 수 있게 로그인하지 않은 것으로 본다
  const viewer: Viewer = session.error ? null : session.data?.user

  if (isLoginPage(pathname)) return <LoginPage viewer={viewer} />
  return <UserLayout viewer={viewer}>{route(pathname, viewer)}</UserLayout>
}

function route(pathname: string, viewer: Viewer) {
  if (pathname === homePath()) return <HomePage viewer={viewer} />
  const m = matchLearnPath(pathname)
  if (m?.page === 'course') return <CoursePage courseId={m.courseId} tab="outline" viewer={viewer} />
  if (m?.page === 'syllabus') return <CoursePage courseId={m.courseId} tab="syllabus" viewer={viewer} />
  if (m?.page === 'notices') return <CoursePage courseId={m.courseId} tab="notices" viewer={viewer} />
  if (m?.page === 'notice') return <NoticePage courseId={m.courseId} noticeId={m.noticeId} viewer={viewer} />
  if (m?.page === 'task') return <TaskPage courseId={m.courseId} taskId={m.taskId} viewer={viewer} />
  return <NotFoundPage homeHref={homePath()} homeLabel="코스 목록" />
}
