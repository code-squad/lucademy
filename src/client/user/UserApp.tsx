// 사용자 화면(/a 로 시작하지 않는 모든 주소)의 시작점. 로그인 상태를 한 번 확인하고, 주소를 보고 화면을 고른다.
// 화면 안의 이동은 페이지를 새로 불러오지 않는다(useClientNavigation). 로그인 확인도 처음 한 번만 한다.
// 새 페이지는 여기에 추가한다. user/pages/ 폴더는 주소와 같은 모양으로 둔다.
//   /                 → pages/HomePage    (공개 코스 목록. 누구나)
// 로그인이 필요한 화면은 태스크와 마이페이지뿐이다. 코스·강의계획서·공지는 누구나 본다.
//   /login            → pages/LoginPage   (틀 없이 가운데 상자만)
//   /courses/:courseId                → pages/courses/CoursePage (목차 탭: 스텝·태스크 목록. 누구나)
//   /courses/:courseId/syllabus       → pages/courses/CoursePage (강의계획서 탭. 누구나)
//   /courses/:courseId/notices        → pages/courses/CoursePage (공지사항 탭. 누구나)
//   /courses/:courseId/notices/:noticeId → pages/courses/NoticePage (공지 하나. 누구나)
//   /courses/:courseId/tasks/:taskId  → pages/courses/TaskPage   (태스크 본문. 수강 승인된 수강생만)
//   /me                               → pages/MyPage               (마이페이지: 내 계정 · 비밀번호 변경. 로그인한 수강생만)
import type { User } from '../../shared/models/index.ts'
import { useAsync } from '../common/hooks/index.ts'
import { NotFoundPage } from '../common/pages/NotFoundPage.tsx'
import { sessionApi } from './api/index.ts'
import { useClientNavigation } from './hooks/index.ts'
import { UserLayout } from './components/index.ts'
import { CoursePage } from './pages/courses/CoursePage.tsx'
import { NoticePage } from './pages/courses/NoticePage.tsx'
import { TaskPage } from './pages/courses/TaskPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { MyPage } from './pages/MyPage.tsx'
import { homePath, isLoginPage, isMePage, matchLearnPath } from './utils/index.ts'

/** 로그인한 수강생. 확인하는 중이면 undefined, 로그인하지 않았으면 null */
export type Viewer = User | null | undefined

export function UserApp() {
  const pathname = useClientNavigation()
  const session = useAsync(sessionApi.current, [])
  // 로그인 상태를 확인하지 못해도(서버 오류) 코스 목록은 볼 수 있게 로그인하지 않은 것으로 본다
  const viewer: Viewer = session.error ? null : session.data?.user

  if (isLoginPage(pathname)) return <LoginPage viewer={viewer} />
  return <UserLayout viewer={viewer}>{route(pathname, viewer)}</UserLayout>
}

function route(pathname: string, viewer: Viewer) {
  if (pathname === homePath()) return <HomePage />
  if (isMePage(pathname)) return <MyPage viewer={viewer} />
  const m = matchLearnPath(pathname)
  if (m?.page === 'course') return <CoursePage courseId={m.courseId} tab="outline" viewer={viewer} />
  if (m?.page === 'syllabus') return <CoursePage courseId={m.courseId} tab="syllabus" viewer={viewer} />
  if (m?.page === 'notices') return <CoursePage courseId={m.courseId} tab="notices" viewer={viewer} />
  if (m?.page === 'notice') return <NoticePage courseId={m.courseId} noticeId={m.noticeId} />
  if (m?.page === 'task') return <TaskPage courseId={m.courseId} taskId={m.taskId} viewer={viewer} />
  return <NotFoundPage homeHref={homePath()} homeLabel="코스 목록" />
}
