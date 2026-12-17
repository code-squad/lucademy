// 관리자 화면의 주소(pathname)를 보고 어떤 화면을 보여줄지 고른다. 새 페이지는 여기에 추가한다.
// 관리자 주소는 모두 /a 로 시작한다(utils/paths.ts의 ADMIN_BASE). 아래 표는 /a 뒤의 모양이다.
// admin/pages/ 폴더는 주소와 같은 모양으로 둔다. 추가·수정은 모두 자기 페이지에서 한다.
//   /a/login                                         → pages/AdminLoginPage (로그인 없이 열린다. AdminApp.tsx에서 고른다)
//   /a                                               → pages/CourseListPage
//   /a/courses/new                                   → pages/courses/CourseNewPage
//   /a/courses/:courseId/edit                        → pages/courses/CourseEditPage
//   /a/courses/:courseId/syllabus                    → pages/courses/SyllabusEditPage
//   /a/courses/:courseId/notices                     → pages/courses/notices/NoticeListPage
//   /a/courses/:courseId/notices/new                 → pages/courses/notices/NoticeNewPage
//   /a/courses/:courseId/notices/:noticeId/edit      → pages/courses/notices/NoticeEditPage
//   /a/courses/:courseId/enrollments                 → pages/courses/enrollments/EnrollmentListPage
//   /a/courses/:courseId/enrollments/new             → pages/courses/enrollments/EnrollmentNewPage
//   /a/courses/:courseId/steps/new                   → pages/courses/steps/StepNewPage
//   /a/courses/:courseId/steps/:stepId/edit          → pages/courses/steps/StepEditPage
//   /a/courses/:courseId/steps/:stepId/tasks/new     → pages/courses/tasks/TaskNewPage
//   /a/courses/:courseId/tasks/:taskId/edit          → pages/courses/tasks/TaskEditPage
//   /a/users                                         → pages/users/UserListPage
//   /a/users/new                                     → pages/users/UserNewPage
import { CourseListPage } from './pages/CourseListPage.tsx'
import { NotFoundPage } from '../common/pages/NotFoundPage.tsx'
import { CourseEditPage } from './pages/courses/CourseEditPage.tsx'
import { CourseNewPage } from './pages/courses/CourseNewPage.tsx'
import { EnrollmentListPage } from './pages/courses/enrollments/EnrollmentListPage.tsx'
import { EnrollmentNewPage } from './pages/courses/enrollments/EnrollmentNewPage.tsx'
import { NoticeEditPage } from './pages/courses/notices/NoticeEditPage.tsx'
import { NoticeListPage } from './pages/courses/notices/NoticeListPage.tsx'
import { NoticeNewPage } from './pages/courses/notices/NoticeNewPage.tsx'
import { SyllabusEditPage } from './pages/courses/SyllabusEditPage.tsx'
import { StepEditPage } from './pages/courses/steps/StepEditPage.tsx'
import { StepNewPage } from './pages/courses/steps/StepNewPage.tsx'
import { TaskEditPage } from './pages/courses/tasks/TaskEditPage.tsx'
import { TaskNewPage } from './pages/courses/tasks/TaskNewPage.tsx'
import { UserListPage } from './pages/users/UserListPage.tsx'
import { UserNewPage } from './pages/users/UserNewPage.tsx'
import { ADMIN_BASE, adminHomePath } from './utils/index.ts'

// 주소가 pattern과 맞으면 :자리의 값들을(디코딩해서) 돌려준다
const match = (pathname: string, pattern: RegExp) => pathname.match(pattern)?.slice(1).map(decodeURIComponent)

/** 관리자 주소를 받아 화면을 고른다. /a 를 떼고 나머지 모양으로 찾는다. */
export function route(adminPathname: string) {
  const pathname = adminPathname.slice(ADMIN_BASE.length) || '/'
  if (pathname === '/') return <CourseListPage />
  if (/^\/courses\/new\/?$/.test(pathname)) return <CourseNewPage />
  if (/^\/users\/?$/.test(pathname)) return <UserListPage />
  if (/^\/users\/new\/?$/.test(pathname)) return <UserNewPage />

  let p: string[] | undefined
  if ((p = match(pathname, /^\/courses\/([^/]+)\/edit\/?$/))) return <CourseEditPage id={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/syllabus\/?$/))) return <SyllabusEditPage courseId={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/enrollments\/?$/))) return <EnrollmentListPage courseId={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/enrollments\/new\/?$/))) return <EnrollmentNewPage courseId={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/notices\/?$/))) return <NoticeListPage courseId={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/notices\/new\/?$/))) return <NoticeNewPage courseId={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/notices\/([^/]+)\/edit\/?$/))) {
    return <NoticeEditPage courseId={p[0]} noticeId={p[1]} />
  }
  if ((p = match(pathname, /^\/courses\/([^/]+)\/steps\/new\/?$/))) return <StepNewPage courseId={p[0]} />
  if ((p = match(pathname, /^\/courses\/([^/]+)\/steps\/([^/]+)\/edit\/?$/))) {
    return <StepEditPage courseId={p[0]} stepId={p[1]} />
  }
  if ((p = match(pathname, /^\/courses\/([^/]+)\/steps\/([^/]+)\/tasks\/new\/?$/))) {
    return <TaskNewPage courseId={p[0]} stepId={p[1]} />
  }
  if ((p = match(pathname, /^\/courses\/([^/]+)\/tasks\/([^/]+)\/edit\/?$/))) {
    return <TaskEditPage courseId={p[0]} taskId={p[1]} />
  }

  return <NotFoundPage homeHref={adminHomePath()} homeLabel="콘텐츠 목록" />
}
