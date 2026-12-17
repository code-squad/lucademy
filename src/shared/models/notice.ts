/** 코스의 공지사항 하나. 게시판처럼 코스마다 여러 개를 쓴다. */
export interface Notice {
  id: string
  courseId: string
  title: string
  /** 본문(마크다운) */
  content: string
  /** 고정 공지: 목록 맨 위에 늘 보인다 */
  pinned: boolean
  createdAt: string
  /** 마지막으로 고친 때. 고친 적이 없으면 createdAt과 같다 */
  updatedAt: string
}

/** 공지 쓰기 요청 */
export type NoticeInput = Pick<Notice, 'title' | 'content' | 'pinned'>
/** 공지 수정 요청. 넣은 것만 바뀐다 */
export type NoticeUpdate = Partial<NoticeInput>

/** 수강생 화면의 공지 목록 한 줄 (본문은 빼고 보낸다) */
export type NoticeSummary = Pick<Notice, 'id' | 'title' | 'pinned' | 'createdAt' | 'updatedAt'>

/** 수강생이 보는 공지 하나 */
export interface NoticeDetail {
  course: { id: string; title: string }
  notice: Notice
}

export const NOTICE_TITLE_MAX_LENGTH = 100
/** 구글 시트 한 칸(50,000자)보다 조금 작게 둔다 (강의계획서와 같다) */
export const NOTICE_CONTENT_MAX_LENGTH = 45_000

/** 공지 목록 순서: 고정 공지 먼저, 그 안에서는 최근에 쓴 것부터 */
export const byNoticeOrder = (a: Pick<Notice, 'pinned' | 'createdAt'>, b: Pick<Notice, 'pinned' | 'createdAt'>) =>
  Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt)
