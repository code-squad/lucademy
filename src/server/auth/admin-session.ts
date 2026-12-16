// 관리자 로그인: .env의 ADMIN_ID / ADMIN_PASSWORD와 비교하고, 로그인 상태는 서명한 쿠키로 기억한다.
//
// 쿠키 값 = "만료시각.서명". 서명은 서버만 아는 키로 만든 HMAC이라 브라우저에서 고치면 맞지 않는다.
// 서버 메모리에 아무것도 두지 않으므로 서버를 다시 켜거나 서버리스에 올려도 그대로 동작한다.
// 서명 키는 .env의 비밀 값들로 만든다. 그래서 관리자 아이디·비밀번호를 바꾸면 기존 로그인은 모두 풀린다.
import { createHash, createHmac } from 'node:crypto'
import type { Request, Response } from 'express'
import { readCookie, sameText, sessionCookieOptions } from './cookies.ts'

export const ADMIN_COOKIE = 'lucademy_admin'
const SESSION_DAYS = 7

interface AdminCredentials { id: string; password: string }

/** .env의 관리자 계정. 설정하지 않았으면 null (npm run setup:google 로 정한다). */
export function adminCredentials(): AdminCredentials | null {
  const { ADMIN_ID, ADMIN_PASSWORD } = process.env
  return ADMIN_ID && ADMIN_PASSWORD ? { id: ADMIN_ID, password: ADMIN_PASSWORD } : null
}

/** 입력한 아이디·비밀번호가 .env의 관리자 계정과 같은지 */
export function isAdminLogin(id: string, password: string): boolean {
  const admin = adminCredentials()
  if (!admin) return false
  // 둘 다 비교해서, 아이디만 맞았는지 응답 시간으로 알 수 없게 한다
  const idOk = sameText(id, admin.id)
  const passwordOk = sameText(password, admin.password)
  return idOk && passwordOk
}

function sign(value: string, admin: AdminCredentials): string {
  const key = createHash('sha256')
    .update(`lucademy-admin-session\n${admin.id}\n${admin.password}\n${process.env.GOOGLE_PRIVATE_KEY ?? ''}`)
    .digest()
  return createHmac('sha256', key).update(value).digest('base64url')
}

/** 로그인 쿠키를 붙인다 */
export function setAdminCookie(req: Request, res: Response) {
  const admin = adminCredentials()
  if (!admin) return
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  const value = `${expires}.${sign(String(expires), admin)}`
  res.cookie(ADMIN_COOKIE, value, sessionCookieOptions(req, expires))
}

export function clearAdminCookie(res: Response) {
  res.clearCookie(ADMIN_COOKIE, { path: '/' })
}

/** 로그인한 관리자 요청인지: 서명이 맞고 만료되지 않았으면 true */
export function isAdminRequest(req: Request): boolean {
  const admin = adminCredentials()
  const [expires, signature] = readCookie(req, ADMIN_COOKIE)?.split('.') ?? []
  if (!admin || !expires || !signature || Number(expires) < Date.now()) return false
  return sameText(signature, sign(expires, admin))
}
