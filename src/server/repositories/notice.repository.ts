// 공지사항을 시트에서 읽고 쓴다.
import { randomUUID } from 'node:crypto'
import { appendRow, deleteRows, readRows, updateRow, type Row } from '../db/sheets.ts'
import { byNoticeOrder, type Notice, type NoticeInput, type NoticeUpdate } from '../../shared/models/index.ts'

const toNotice = (r: Row): Notice => ({
  id: r.id,
  courseId: r.courseId,
  title: r.title,
  content: r.content,
  pinned: r.pinned === 'true',
  createdAt: r.createdAt,
  updatedAt: r.updatedAt || r.createdAt,
})

/** 코스의 공지 목록. 고정 공지 먼저, 그다음 최근 것부터 */
export async function listNotices(courseId: string): Promise<Notice[]> {
  return (await readRows('notices')).map(toNotice).filter((n) => n.courseId === courseId).sort(byNoticeOrder)
}

export async function getNotice(id: string): Promise<Notice | null> {
  return (await readRows('notices')).map(toNotice).find((n) => n.id === id) ?? null
}

export async function createNotice(courseId: string, input: NoticeInput): Promise<Notice> {
  const now = new Date().toISOString()
  const notice: Notice = { id: randomUUID(), courseId, ...input, createdAt: now, updatedAt: now }
  await appendRow('notices', { ...notice, pinned: String(notice.pinned) })
  return notice
}

/** 공지를 고치고 고친 공지를 돌려준다. 없으면 null */
export async function updateNotice(id: string, update: NoticeUpdate): Promise<Notice | null> {
  const values: Record<string, string> = { updatedAt: new Date().toISOString() }
  if (update.title !== undefined) values.title = update.title
  if (update.content !== undefined) values.content = update.content
  if (update.pinned !== undefined) values.pinned = String(update.pinned)
  const found = await updateRow('notices', id, values)
  return found ? getNotice(id) : null
}

/** 공지를 지운다. 지웠으면 true, 없으면 false */
export async function deleteNotice(id: string): Promise<boolean> {
  return (await deleteRows('notices', new Set([id]))).length > 0
}
