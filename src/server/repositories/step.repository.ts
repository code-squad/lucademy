// 스텝을 시트에서 읽고 쓴다.
import { randomUUID } from 'node:crypto'
import { appendRow, readRows, updateRow, type Row } from '../db/sheets.ts'
import type { Step, StepUpdate } from '../../shared/models/index.ts'
import { byOrder } from '../utils/index.ts'

const toStep = (r: Row): Step => ({
  id: r.id,
  courseId: r.courseId,
  title: r.title,
  order: Number(r.order) || 0,
})

export async function listSteps(courseId: string): Promise<Step[]> {
  return (await readRows('steps')).map(toStep).filter((s) => s.courseId === courseId).sort(byOrder)
}

export async function getStep(id: string): Promise<Step | null> {
  return (await readRows('steps')).map(toStep).find((s) => s.id === id) ?? null
}

export async function createStep(input: { courseId: string; title: string }): Promise<Step> {
  const steps = await listSteps(input.courseId)
  const step: Step = { id: randomUUID(), courseId: input.courseId, title: input.title, order: steps.length + 1 }
  await appendRow('steps', { ...step })
  return step
}

/** 스텝을 바꾸고 바뀐 스텝을 돌려준다. 없는 스텝이면 null. */
export async function updateStep(id: string, update: StepUpdate): Promise<Step | null> {
  const found = await updateRow('steps', id, { ...update })
  return found ? getStep(id) : null
}
