// 공지 쓰기·수정 요청 본문을 검사한다. 관리자 API에서 쓴다.
import { NOTICE_CONTENT_MAX_LENGTH, NOTICE_TITLE_MAX_LENGTH, type NoticeUpdate } from '../../shared/models/index.ts'
import { isText } from './validate.ts'

/**
 * 보낸 값만 검사해서 NoticeUpdate로 돌려준다. 잘못된 값이 있으면 { error }.
 * required면(공지 쓰기) 제목이 꼭 있어야 한다.
 */
export function readNoticeInput(body: unknown, required: boolean): { value: NoticeUpdate } | { error: string } {
  const { title, content, pinned } = (body ?? {}) as Record<string, unknown>
  const value: NoticeUpdate = {}

  if (title !== undefined || required) {
    if (!isText(title)) return { error: '제목을 입력해 주세요.' }
    if (title.trim().length > NOTICE_TITLE_MAX_LENGTH) return { error: `제목은 ${NOTICE_TITLE_MAX_LENGTH}자까지 쓸 수 있어요.` }
    value.title = title.trim()
  }
  if (content !== undefined) {
    if (typeof content !== 'string') return { error: 'content는 문자열입니다.' }
    if (content.length > NOTICE_CONTENT_MAX_LENGTH) {
      return { error: `본문은 ${NOTICE_CONTENT_MAX_LENGTH.toLocaleString()}자까지 쓸 수 있어요.` }
    }
    value.content = content.trimEnd()
  }
  if (pinned !== undefined) {
    if (typeof pinned !== 'boolean') return { error: 'pinned는 true 또는 false입니다.' }
    value.pinned = pinned
  }
  return { value }
}
