// 사용자 화면 주소를 만드는 함수. 주소 모양을 바꾸면 user/UserApp.tsx의 주소 표도 같이 바꾼다.
// 관리자 화면(/a...)과 겹치지 않게 /a 로 시작하는 주소는 쓰지 않는다.
const e = encodeURIComponent

export const homePath = () => '/'
/** 코스 학습 화면 (아직 없다. 로그인한 뒤 돌아갈 곳으로 쓴다) */
export const learnCoursePath = (courseId: string) => `/courses/${e(courseId)}`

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
