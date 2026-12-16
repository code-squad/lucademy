// 태스크를 시트에서 읽고 쓴다.
import { randomUUID } from 'node:crypto'
import { appendRow, readRows, type Row } from '../db/sheets.ts'
import type { Task } from '../../shared/models/index.ts'
import { byOrder } from '../utils/index.ts'

const toTask = (r: Row): Task => ({
  id: r.id,
  stepId: r.stepId,
  title: r.title,
  content: r.content,
  order: Number(r.order) || 0,
})

export async function listTasks(stepId: string): Promise<Task[]> {
  return (await readRows('tasks')).map(toTask).filter((t) => t.stepId === stepId).sort(byOrder)
}

/** 여러 스텝의 태스크를 시트에서 한 번만 읽어 가져온다 */
export async function listTasksOfSteps(stepIds: string[]): Promise<Task[]> {
  const ids = new Set(stepIds)
  return (await readRows('tasks')).map(toTask).filter((t) => ids.has(t.stepId)).sort(byOrder)
}

export async function createTask(input: { stepId: string; title: string; content?: string }): Promise<Task> {
  const tasks = await listTasks(input.stepId)
  const task: Task = {
    id: randomUUID(),
    stepId: input.stepId,
    title: input.title,
    content: input.content ?? '',
    order: tasks.length + 1,
  }
  await appendRow('tasks', { ...task })
  return task
}
