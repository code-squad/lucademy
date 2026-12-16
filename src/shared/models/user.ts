/** 관리자가 만들어 주는 수강생 계정. 비밀번호(해시)는 서버 밖으로 내보내지 않으므로 여기에 없다. */
export interface User {
  id: string
  /** 로그인할 때 쓰는 아이디 (영문 소문자로 저장) */
  loginId: string
  name: string
  createdAt: string
}

/** 수강생 계정 만들기 요청 한 명분 */
export interface UserCreate {
  loginId: string
  name: string
  /** 처음 비밀번호. 서버가 해시로 바꿔 저장한다. */
  password: string
}

// 화면과 서버가 같은 규칙으로 검사한다
/** 아이디: 영문 소문자·숫자·점·밑줄·하이픈으로 3~32자 */
export const LOGIN_ID_PATTERN = /^[a-z0-9._-]{3,32}$/
export const MIN_PASSWORD_LENGTH = 8
export const MAX_NAME_LENGTH = 50
/** 한 번에 만들 수 있는 최대 인원 */
export const MAX_USERS_PER_REQUEST = 300

/** 한 명분 값의 문제. 문제가 없으면 null. (아이디는 소문자로 바꾼 뒤 검사한다) */
export function userCreateProblem(input: { loginId?: unknown; name?: unknown; password?: unknown }): string | null {
  const { loginId, name, password } = input
  if (typeof name !== 'string' || name.trim() === '') return '이름이 비어 있어요.'
  if (name.trim().length > MAX_NAME_LENGTH) return `이름은 ${MAX_NAME_LENGTH}자까지 쓸 수 있어요.`
  if (typeof loginId !== 'string' || !LOGIN_ID_PATTERN.test(loginId.trim().toLowerCase())) {
    return '아이디는 영문·숫자·점(.)·밑줄(_)·하이픈(-)으로 3~32자예요.'
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이에요.`
  }
  return null
}
