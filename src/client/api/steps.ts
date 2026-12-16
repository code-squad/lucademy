import type { Step, StepUpdate } from '../../shared/models/index.ts'
import { request } from './client.ts'

export const stepsApi = {
  update: (id: string, update: StepUpdate) =>
    request<Step>(`/steps/${encodeURIComponent(id)}`, { method: 'PATCH', body: update }),
}
