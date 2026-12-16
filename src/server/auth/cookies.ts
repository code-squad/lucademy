// 로그인 쿠키에 함께 쓰는 작은 도구 (관리자·수강생 공용)
import { createHash, timingSafeEqual } from 'node:crypto'
import type { CookieOptions, Request } from 'express'

/** 요청의 쿠키에서 이름이 name인 값 */
export function readCookie(req: Request, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
}

/** 길이와 상관없이 일정한 시간에 비교한다(글자를 하나씩 맞혀 보는 공격을 막는다) */
export const sameText = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

/** 로그인 쿠키의 공통 설정 */
export function sessionCookieOptions(req: Request, expires: number): CookieOptions {
  return {
    httpOnly: true, // 화면의 자바스크립트로는 읽을 수 없다
    sameSite: 'lax', // 다른 사이트에서 보낸 요청에는 붙지 않는다
    secure: req.secure, // https로 접속했을 때는 https에서만 보낸다
    path: '/',
    expires: new Date(expires),
  }
}
