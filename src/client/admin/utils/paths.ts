// 화면 주소를 만드는 함수. 주소 모양을 바꾸면 app/router.tsx도 같이 바꾼다.
// 관리자 화면은 모두 ADMIN_BASE 아래에 둔다(사용자 화면과 구분). 앞자리를 바꾸려면 이 값만 고치면 된다.
const e = encodeURIComponent

export const ADMIN_BASE = '/a'

export const adminHomePath = () => ADMIN_BASE

/** 관리자 화면 주소인지 (/a 또는 /a/...) */
export const isAdminPath = (pathname: string) => pathname === ADMIN_BASE || pathname.startsWith(`${ADMIN_BASE}/`)
export const isAdminLoginPage = (pathname: string) => pathname.replace(/\/$/, '') === `${ADMIN_BASE}/login`

/** 관리자 로그인 화면. next를 넘기면 로그인한 뒤 그 화면으로 돌아간다. */
export const adminLoginPath = (next?: string) =>
  `${ADMIN_BASE}/login${next && next !== ADMIN_BASE ? `?next=${e(next)}` : ''}`

/** 로그인 뒤 돌아갈 주소. 다른 사이트로 보내는 데 쓰이지 않도록 관리자 화면 주소만 받는다. */
export function safeAdminNext(next: string | null): string {
  if (!next || next.startsWith('//') || !isAdminPath(next.split(/[?#]/)[0]) || isAdminLoginPage(next.split(/[?#]/)[0])) {
    return ADMIN_BASE
  }
  return next
}
export const coursePath = (courseId: string) => `${ADMIN_BASE}?course=${e(courseId)}`
/** 콘텐츠 화면에서 그 태스크 내용을 연 채로 */
export const taskPath = (courseId: string, taskId: string) => `${coursePath(courseId)}&task=${e(taskId)}`
export const courseNewPath = () => `${ADMIN_BASE}/courses/new`
export const courseEditPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/edit`
export const syllabusEditPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/syllabus`
export const noticesPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/notices`
export const noticeNewPath = (courseId: string) => `${noticesPath(courseId)}/new`
export const noticeEditPath = (courseId: string, noticeId: string) => `${noticesPath(courseId)}/${e(noticeId)}/edit`
export const enrollmentsPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/enrollments`
export const enrollmentNewPath = (courseId: string) => `${enrollmentsPath(courseId)}/new`
export const stepNewPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/steps/new`
export const stepEditPath = (courseId: string, stepId: string) =>
  `${ADMIN_BASE}/courses/${e(courseId)}/steps/${e(stepId)}/edit`
export const taskNewPath = (courseId: string, stepId: string) =>
  `${ADMIN_BASE}/courses/${e(courseId)}/steps/${e(stepId)}/tasks/new`
export const taskEditPath = (courseId: string, taskId: string) =>
  `${ADMIN_BASE}/courses/${e(courseId)}/tasks/${e(taskId)}/edit`
export const usersPath = () => `${ADMIN_BASE}/users`
export const userNewPath = () => `${ADMIN_BASE}/users/new`
