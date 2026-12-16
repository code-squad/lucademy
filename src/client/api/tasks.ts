import type { Task, TaskUpdate } from '../../shared/models/index.ts'
import { request } from './client.ts'

export const tasksApi = {
  update: (id: string, update: TaskUpdate) =>
    request<Task>(`/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: update }),
}
