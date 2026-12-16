// 수강생 계정을 시트에서 읽고 쓴다. 비밀번호 해시는 이 파일 밖으로 내보내지 않는다(로그인 확인용 함수만 예외).
import { randomUUID } from 'node:crypto'
import { appendRows, deleteRows, readRows, type Row, updateCells } from '../db/sheets.ts'
import type { User, UserCreate } from '../../shared/models/index.ts'
import { hashPassword } from '../auth/password.ts'

const toUser = (r: Row): User => ({
  id: r.id,
  loginId: r.loginId,
  name: r.name,
  createdAt: r.createdAt,
})

/** 수강생 목록 (만든 순서) */
export async function listUsers(): Promise<User[]> {
  return (await readRows('users')).map(toUser)
}

/** id로 계정 찾기 (수강생 로그인 쿠키 확인용). passwordHash는 로그인이 아직 유효한지 확인하는 데만 쓴다. */
export async function findUserById(id: string): Promise<(User & { passwordHash: string }) | null> {
  const row = (await readRows('users')).find((r) => r.id === id)
  return row ? { ...toUser(row), passwordHash: row.passwordHash } : null
}

/** 아이디로 계정 찾기. 대소문자는 구분하지 않는다. passwordHash는 로그인 확인에만 쓴다. */
export async function findUserByLoginId(loginId: string): Promise<(User & { passwordHash: string }) | null> {
  const row = (await readRows('users')).find((r) => r.loginId.toLowerCase() === loginId.toLowerCase())
  return row ? { ...toUser(row), passwordHash: row.passwordHash } : null
}

export type CreateUsersResult =
  | { ok: true; users: User[] }
  | { ok: false; duplicates: string[] } // 이미 있거나 목록 안에서 겹치는 아이디

/**
 * 여러 수강생 계정을 한 번에 만든다. 하나라도 아이디가 겹치면 아무것도 만들지 않는다(전부 아니면 전무).
 * 시트에는 한 번의 요청으로 모두 추가한다.
 */
export async function createUsers(inputs: UserCreate[]): Promise<CreateUsersResult> {
  const existing = new Set((await readRows('users')).map((r) => r.loginId.toLowerCase()))
  const seen = new Set<string>()
  const duplicates = new Set<string>()
  for (const { loginId } of inputs) {
    const id = loginId.toLowerCase()
    if (existing.has(id) || seen.has(id)) duplicates.add(id)
    seen.add(id)
  }
  if (duplicates.size > 0) return { ok: false, duplicates: [...duplicates] }

  const createdAt = new Date().toISOString()
  const rows = await Promise.all(inputs.map(async (input) => ({
    id: randomUUID(),
    loginId: input.loginId.toLowerCase(),
    name: input.name,
    createdAt,
    passwordHash: await hashPassword(input.password),
  })))
  await appendRows('users', rows)
  return { ok: true, users: rows.map(({ passwordHash: _, ...user }) => user) }
}

/** 여러 수강생의 비밀번호를 새로 정한다. 찾은 계정의 id 목록을 돌려준다. */
export async function resetPasswords(inputs: { id: string; password: string }[]): Promise<string[]> {
  const changes = new Map<string, Record<string, string>>()
  for (const { id, password } of inputs) changes.set(id, { passwordHash: await hashPassword(password) })
  return updateCells('users', changes)
}

/** 수강생 계정을 지운다. 지운 계정의 id 목록을 돌려준다. */
export async function deleteUsers(ids: string[]): Promise<string[]> {
  return deleteRows('users', new Set(ids))
}
