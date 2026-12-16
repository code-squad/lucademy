import type { Task, TaskUpdate } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

export const tasksApi = {
  create: (stepId: string, input: { title: string; content?: string }) =>
    request<Task>(`/steps/${encodeURIComponent(stepId)}/tasks`, { method: 'POST', body: input }),
  update: (id: string, update: TaskUpdate) =>
    request<Task>(`/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: update }),
}
