/** 관리자가 만들어 주는 수강생 계정. 비밀번호(해시)는 서버 밖으로 내보내지 않으므로 여기에 없다. */
export interface User {
  id: string
  /** 로그인할 때 쓰는 아이디 */
  loginId: string
  name: string
  createdAt: string
}
