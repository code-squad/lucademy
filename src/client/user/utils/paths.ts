// 사용자 화면 주소를 만드는 함수. 주소 모양을 바꾸면 user/UserApp.tsx의 주소 표도 같이 바꾼다.
// 관리자 화면(/a...)과 겹치지 않게 /a 로 시작하는 주소는 쓰지 않는다.
const e = encodeURIComponent

export const homePath = () => '/'
/** 코스의 스텝·태스크 목록 */
export const learnCoursePath = (courseId: string) => `/courses/${e(courseId)}`
/** 코스의 강의계획서 */
export const learnSyllabusPath = (courseId: string) => `${learnCoursePath(courseId)}/syllabus`
/** 코스의 공지 목록 */
export const learnNoticesPath = (courseId: string) => `${learnCoursePath(courseId)}/notices`
/** 공지 하나 */
export const learnNoticePath = (courseId: string, noticeId: string) => `${learnNoticesPath(courseId)}/${e(noticeId)}`
/** 태스크 하나 (본문 읽기) */
export const learnTaskPath = (courseId: string, taskId: string) => `${learnCoursePath(courseId)}/tasks/${e(taskId)}`

/** 마이페이지 (내 계정 · 비밀번호 변경) */
export const mePath = () => '/me'
export const isMePage = (pathname: string) => pathname.replace(/\/$/, '') === mePath()

export const isLoginPage = (pathname: string) => pathname.replace(/\/$/, '') === '/login'
/** 로그인 화면. next를 넘기면 로그인한 뒤 그 화면으로 간다. */
export const loginPath = (next?: string) => `/login${next ? `?next=${e(next)}` : ''}`

/** 로그인 뒤 돌아갈 주소. 다른 사이트나 관리자 화면으로 보내지 않도록 사용자 화면 주소만 받는다. */
export function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return homePath()
  const path = next.split(/[?#]/)[0]
  if (path === '/a' || path.startsWith('/a/') || isLoginPage(path)) return homePath()
  return next
}

/** next가 코스 학습 화면이면 그 코스 id */
export function courseIdOf(next: string): string | undefined {
  const m = next.match(/^\/courses\/([^/?#]+)/)
  return m ? decodeURIComponent(m[1]) : undefined
}

/** 사용자 화면 주소를 읽어 어떤 페이지인지 알려준다. 모르는 주소면 null */
export function matchLearnPath(pathname: string):
  | { page: 'course'; courseId: string }
  | { page: 'syllabus'; courseId: string }
  | { page: 'notices'; courseId: string }
  | { page: 'notice'; courseId: string; noticeId: string }
  | { page: 'task'; courseId: string; taskId: string }
  | null {
  const d = decodeURIComponent
  const task = pathname.match(/^\/courses\/([^/]+)\/tasks\/([^/]+)\/?$/)
  if (task) return { page: 'task', courseId: d(task[1]), taskId: d(task[2]) }
  const notice = pathname.match(/^\/courses\/([^/]+)\/notices\/([^/]+)\/?$/)
  if (notice) return { page: 'notice', courseId: d(notice[1]), noticeId: d(notice[2]) }
  const notices = pathname.match(/^\/courses\/([^/]+)\/notices\/?$/)
  if (notices) return { page: 'notices', courseId: d(notices[1]) }
  const syllabus = pathname.match(/^\/courses\/([^/]+)\/syllabus\/?$/)
  if (syllabus) return { page: 'syllabus', courseId: d(syllabus[1]) }
  const course = pathname.match(/^\/courses\/([^/]+)\/?$/)
  if (course) return { page: 'course', courseId: d(course[1]) }
  return null
}
