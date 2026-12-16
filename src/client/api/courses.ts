import type { Course, StepWithTasks } from '../../shared/models/index.ts'
import { request } from './client.ts'

export const coursesApi = {
  list: () => request<Course[]>('/courses'),
  get: (id: string) => request<Course>(`/courses/${encodeURIComponent(id)}`),
  steps: (id: string) => request<StepWithTasks[]>(`/courses/${encodeURIComponent(id)}/steps`),
}
