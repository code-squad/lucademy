import type { Notice, NoticeInput, NoticeUpdate } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

const e = encodeURIComponent

export const noticesApi = {
  /** 코스의 공지 목록 (고정 먼저, 최근 것부터) */
  list: (courseId: string) => request<Notice[]>(`/courses/${e(courseId)}/notices`),
  create: (courseId: string, input: NoticeInput) =>
    request<Notice>(`/courses/${e(courseId)}/notices`, { method: 'POST', body: input }),
  get: (id: string) => request<Notice>(`/notices/${e(id)}`),
  update: (id: string, update: NoticeUpdate) => request<Notice>(`/notices/${e(id)}`, { method: 'PATCH', body: update }),
  remove: (id: string) => request<void>(`/notices/${e(id)}`, { method: 'DELETE' }),
}
