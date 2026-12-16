// 코스 목차(스텝 + 각 스텝의 태스크)를 읽고 순서를 바꾼다.
import { updateOrders } from '../db/sheets.ts'
import type { OutlineOrder, StepWithTasks } from '../../shared/models/index.ts'
import { listSteps } from './step.repository.ts'
import { listTasksOfSteps } from './task.repository.ts'

export async function getOutline(courseId: string): Promise<StepWithTasks[]> {
  const steps = await listSteps(courseId)
  const tasks = await listTasksOfSteps(steps.map((s) => s.id))
  return steps.map((step) => ({ ...step, tasks: tasks.filter((t) => t.stepId === step.id) }))
}

/**
 * 받은 순서대로 order를 1부터 다시 매기고 바뀐 목차를 돌려준다.
 * 받은 스텝·태스크가 시트의 것과 다르면(그사이 추가·삭제됨) 아무것도 바꾸지 않고 null.
 */
export async function reorderOutline(courseId: string, { steps }: OutlineOrder): Promise<StepWithTasks[] | null> {
  const current = await getOutline(courseId)
  if (!sameIds(steps.map((s) => s.id), current.map((s) => s.id))) return null
  for (const { id, taskIds } of steps) {
    const step = current.find((s) => s.id === id)
    if (!step || !sameIds(taskIds, step.tasks.map((t) => t.id))) return null
  }

  await updateOrders({
    steps: new Map(steps.map((s, i) => [s.id, i + 1])),
    tasks: new Map(steps.flatMap((s) => s.taskIds.map((id, i) => [id, i + 1] as const))),
  })
  return getOutline(courseId)
}

/** 순서와 상관없이 같은 id들인지 */
const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.toSorted().every((id, i) => id === b.toSorted()[i])
