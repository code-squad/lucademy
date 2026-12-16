import type { Course, CourseStatus, CourseUpdate, OutlineOrder, StepWithTasks } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

const path = (id: string) => `/courses/${encodeURIComponent(id)}`

export const coursesApi = {
  list: () => request<Course[]>('/courses'),
  create: (input: { title: string; description?: string; status?: CourseStatus }) =>
    request<Course>('/courses', { method: 'POST', body: input }),
  get: (id: string) => request<Course>(path(id)),
  steps: (id: string) => request<StepWithTasks[]>(`${path(id)}/steps`),
  reorder: (id: string, order: OutlineOrder) =>
    request<StepWithTasks[]>(`${path(id)}/order`, { method: 'PUT', body: order }),
  update: (id: string, update: CourseUpdate) => request<Course>(path(id), { method: 'PATCH', body: update }),
}
