// /api/admin/users — 수강생 계정 (관리자 전용. routes/admin/index.ts에서 잠근다)
import { Router } from 'express'
import { MAX_USERS_PER_REQUEST, MIN_PASSWORD_LENGTH, userCreateProblem, type UserCreate } from '../../../shared/models/index.ts'
import { createUsers, deleteEnrollmentsOfUsers, deleteUsers, listUsers, resetPasswords } from '../../repositories/index.ts'

export const usersRouter = Router()

// 수강생 목록 (비밀번호 해시는 담지 않는다)
usersRouter.get('/', async (_req, res) => {
  res.json(await listUsers())
})

// 수강생 계정 여러 명 만들기: { users: [{ loginId, name, password }] }
// 한 명이라도 값이 잘못되었거나 아이디가 겹치면 아무도 만들지 않는다.
usersRouter.post('/', async (req, res) => {
  const list: unknown = req.body?.users
  if (!Array.isArray(list) || list.length === 0) {
    return void res.status(400).json({ error: 'users에 만들 수강생 목록을 넣어 주세요.' })
  }
  if (list.length > MAX_USERS_PER_REQUEST) {
    return void res.status(400).json({ error: `한 번에 ${MAX_USERS_PER_REQUEST}명까지 만들 수 있습니다.` })
  }
  for (const [i, item] of list.entries()) {
    const problem = userCreateProblem(item ?? {})
    if (problem) return void res.status(400).json({ error: `${i + 1}번째 줄: ${problem}` })
  }

  const inputs: UserCreate[] = list.map((u: UserCreate) => ({
    loginId: u.loginId.trim().toLowerCase(),
    name: u.name.trim(),
    password: u.password,
  }))
  const result = await createUsers(inputs)
  if (!result.ok) {
    return void res.status(409).json({
      error: `이미 쓰고 있거나 겹치는 아이디가 있습니다: ${result.duplicates.join(', ')}`,
      duplicates: result.duplicates,
    })
  }
  res.status(201).json(result.users)
})

const isIdList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length > 0 && v.length <= MAX_USERS_PER_REQUEST && v.every((id) => typeof id === 'string' && id !== '')

// 비밀번호 초기화: { users: [{ id, password }] }. 새 비밀번호는 화면이 정해서 보내고, 서버는 해시만 저장한다.
// 없는 계정이 섞여 있으면 404이고 아무것도 바꾸지 않는다.
usersRouter.post('/passwords', async (req, res) => {
  const list: unknown = req.body?.users
  if (!Array.isArray(list) || !isIdList(list.map((u) => u?.id))) {
    return void res.status(400).json({ error: `users에 { id, password }를 1~${MAX_USERS_PER_REQUEST}명 넣어 주세요.` })
  }
  if (list.some((u) => typeof u.password !== 'string' || u.password.length < MIN_PASSWORD_LENGTH)) {
    return void res.status(400).json({ error: `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상입니다.` })
  }
  const known = new Set((await listUsers()).map((u) => u.id))
  const missing = list.filter((u) => !known.has(u.id)).length
  if (missing > 0) return void res.status(404).json({ error: `없는 수강생이 ${missing}명 있습니다. 목록을 새로 고쳐 주세요.` })

  const updated = await resetPasswords(list.map((u) => ({ id: u.id, password: u.password })))
  res.json({ updated: updated.length })
})

// 수강생 삭제: { ids: [...] }. 이미 없는 계정은 건너뛴다. 그 사람의 수강 등록도 함께 지운다.
usersRouter.delete('/', async (req, res) => {
  const ids: unknown = req.body?.ids
  if (!isIdList(ids)) return void res.status(400).json({ error: `ids에 지울 수강생 id를 1~${MAX_USERS_PER_REQUEST}개 넣어 주세요.` })
  const deleted = await deleteUsers(ids)
  await deleteEnrollmentsOfUsers(ids)
  res.json({ deleted: deleted.length })
})
