// 수강생 명단 다루기: 붙여넣은 글 해석 → 아이디 자동 만들기 → 비밀번호 만들기 → 검사 → CSV
import { LOGIN_ID_PATTERN, type UserCreate, userCreateProblem } from '../../../shared/models/index.ts'

export interface RosterRow extends UserCreate {
  /** 붙여넣은 글의 몇 번째 줄인지 (1부터) */
  line: number
  /** 아이디를 비워서 자동으로 만든 줄인지 */
  autoId: boolean
  /** 문제가 있으면 그 내용 */
  problem: string | null
}

/** 아이디 자동 만들기에 쓰는 앞부분: 영문 소문자·숫자·점·밑줄·하이픈 1~24자 */
export const ID_PREFIX_PATTERN = /^[a-z0-9._-]{1,24}$/

// 헷갈리기 쉬운 글자(0·O, 1·l·I)는 뺀다. 학생에게 불러 주거나 적어 주기 쉽게.
const PASSWORD_CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function randomPassword(length = 10) {
  const values = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(values, (v) => PASSWORD_CHARS[v % PASSWORD_CHARS.length]).join('')
}

/**
 * 붙여넣은 글을 줄 단위로 읽는다. 한 줄에 한 명: "이름" 또는 "이름, 아이디".
 * 엑셀·구글 시트에서 두 칸을 복사하면 탭으로 나뉘어 들어오므로 탭과 쉼표 모두 받는다.
 * 빈 줄은 건너뛰고, 첫 줄이 "이름"으로 시작하면 머리글로 보고 건너뛴다.
 */
export function parseRoster(text: string): { line: number; name: string; loginId: string }[] {
  return text
    .split(/\r?\n/)
    .map((raw, i) => {
      const [name = '', loginId = ''] = raw.split(/\t|,/).map((cell) => cell.trim())
      return { line: i + 1, name, loginId: loginId.toLowerCase() }
    })
    .filter((row) => row.name !== '' || row.loginId !== '')
    .filter((row, i) => !(i === 0 && /^(이름|name)$/i.test(row.name)))
}

/**
 * 명단을 계정 목록으로 만든다.
 * - 아이디가 빈 줄: 앞부분 + 번호(student001 …)로 만든다. 이미 있는 아이디와 명단의 아이디는 건너뛴다.
 * - 비밀번호: 줄마다 무작위로 만든다. passwords에 같은 줄의 값이 있으면 그대로 쓴다(명단을 고쳐도 바뀌지 않도록).
 * - 검사: 값 규칙, 이미 있는 아이디, 명단 안에서 겹치는 아이디
 */
export function buildRoster(
  parsed: { line: number; name: string; loginId: string }[],
  { prefix, existingIds, passwords }: { prefix: string; existingIds: Set<string>; passwords: Map<number, string> },
): RosterRow[] {
  const taken = new Set([...existingIds, ...parsed.map((r) => r.loginId).filter(Boolean)])
  const autoCount = parsed.filter((r) => !r.loginId).length
  const width = Math.max(3, String(autoCount).length)
  let next = 1
  const nextAutoId = () => {
    for (;;) {
      const id = `${prefix}${String(next++).padStart(width, '0')}`
      if (!taken.has(id)) {
        taken.add(id)
        return id
      }
    }
  }

  const rows = parsed.map((r) => {
    const autoId = r.loginId === ''
    const loginId = autoId ? (ID_PREFIX_PATTERN.test(prefix) ? nextAutoId() : '') : r.loginId
    const password = passwords.get(r.line) ?? randomPassword()
    passwords.set(r.line, password)
    return { line: r.line, name: r.name, loginId, password, autoId, problem: null as string | null }
  })

  const count = new Map<string, number>()
  for (const r of rows) count.set(r.loginId, (count.get(r.loginId) ?? 0) + 1)
  for (const r of rows) {
    if (r.autoId && !ID_PREFIX_PATTERN.test(prefix)) r.problem = '아이디 앞부분을 먼저 정해 주세요.'
    else if (!LOGIN_ID_PATTERN.test(r.loginId)) r.problem = userCreateProblem(r) ?? '아이디가 올바르지 않아요.'
    else r.problem = userCreateProblem(r)
    if (!r.problem && existingIds.has(r.loginId)) r.problem = '이미 있는 아이디예요.'
    if (!r.problem && (count.get(r.loginId) ?? 0) > 1) r.problem = '명단 안에서 아이디가 겹쳐요.'
  }
  return rows
}

/** 만든 계정 목록을 CSV로 (엑셀에서 한글이 깨지지 않도록 BOM을 붙인다) */
export function rosterCsv(rows: { name: string; loginId: string; password: string }[]): string {
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v)
  const lines = [['이름', '아이디', '비밀번호'], ...rows.map((r) => [r.name, r.loginId, r.password])]
  return '﻿' + lines.map((l) => l.map(cell).join(',')).join('\r\n') + '\r\n'
}

/** 구글 시트·엑셀에 바로 붙여넣을 수 있는 탭 구분 글 */
export function rosterTsv(rows: { name: string; loginId: string; password: string }[]): string {
  return [['이름', '아이디', '비밀번호'], ...rows.map((r) => [r.name, r.loginId, r.password])]
    .map((l) => l.join('\t'))
    .join('\n')
}
