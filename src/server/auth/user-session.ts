// 수강생 로그인: 관리자가 만들어 준 계정(시트 users 표)의 아이디·비밀번호로 로그인하고, 서명한 쿠키로 기억한다.
//
// 쿠키 값 = "계정id.만료시각.서명". 관리자 로그인과 같이 서버 메모리에 아무것도 두지 않는다.
// 서명에는 그 계정의 비밀번호 해시도 넣는다(쿠키에는 넣지 않는다). 그래서 관리자가 비밀번호를 초기화하거나
// 계정을 지우면, 그 수강생이 이미 해 둔 로그인도 바로 풀린다.
// 대신 로그인을 확인할 때마다 시트의 users 표를 한 번 읽는다.
import { createHash, createHmac } from 'node:crypto'
import type { Request, Response } from 'express'
import type { User } from '../../shared/models/index.ts'
import { findUserById, findUserByLoginId } from '../repositories/index.ts'
import { readCookie, sameText, sessionCookieOptions } from './cookies.ts'
import { hashPassword, verifyPassword } from './password.ts'

export const USER_COOKIE = 'lucademy_user'
const SESSION_DAYS = 14

// 없는 아이디로 로그인할 때도 같은 시간이 걸리도록 비교에 쓰는 가짜 해시 (응답 시간으로 아이디가 있는지 알 수 없게)
let dummyHash: Promise<string> | undefined

/** 아이디·비밀번호가 맞으면 그 계정, 아니면 null */
export async function verifyUserLogin(loginId: string, password: string) {
  const user = await findUserByLoginId(loginId.trim())
  if (!user) {
    await verifyPassword(password, await (dummyHash ??= hashPassword('lucademy-dummy-password')))
    return null
  }
  return (await verifyPassword(password, user.passwordHash)) ? user : null
}

function sign(userId: string, expires: string, passwordHash: string): string {
  // 서명 키는 서버만 아는 비밀 값(.env의 구글 서비스 계정 키)으로 만든다
  const key = createHash('sha256').update(`lucademy-user-session\n${process.env.GOOGLE_PRIVATE_KEY ?? ''}`).digest()
  return createHmac('sha256', key).update(`${userId}\n${expires}\n${passwordHash}`).digest('base64url')
}

/** 로그인 쿠키를 붙인다 */
export function setUserCookie(req: Request, res: Response, user: { id: string; passwordHash: string }) {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  const value = `${user.id}.${expires}.${sign(user.id, String(expires), user.passwordHash)}`
  res.cookie(USER_COOKIE, value, sessionCookieOptions(req, expires))
}

export function clearUserCookie(res: Response) {
  res.clearCookie(USER_COOKIE, { path: '/' })
}

/** 로그인한 수강생. 쿠키가 없거나, 서명이 틀리거나, 만료됐거나, 계정이 지워졌거나 비밀번호가 바뀌었으면 null */
export async function currentUser(req: Request): Promise<User | null> {
  const [id, expires, signature] = readCookie(req, USER_COOKIE)?.split('.') ?? []
  if (!id || !expires || !signature || !(Number(expires) > Date.now())) return null
  const user = await findUserById(id)
  if (!user || !sameText(signature, sign(id, expires, user.passwordHash))) return null
  const { passwordHash: _, ...rest } = user
  return rest
}
