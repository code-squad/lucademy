import type { Step, StepUpdate } from '../../../shared/models/index.ts'
import { adminRequest as request } from './client.ts'

export const stepsApi = {
  create: (courseId: string, input: { title: string }) =>
    request<Step>(`/courses/${encodeURIComponent(courseId)}/steps`, { method: 'POST', body: input }),
  update: (id: string, update: StepUpdate) =>
    request<Step>(`/steps/${encodeURIComponent(id)}`, { method: 'PATCH', body: update }),
}
