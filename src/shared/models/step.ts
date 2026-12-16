import type { Task } from './task.ts'

export interface Step {
  id: string
  courseId: string
  title: string
  order: number
}

/** 스텝 수정 요청에 담을 수 있는 값 */
export type StepUpdate = Pick<Step, 'title'>

/** 목차용: 스텝과 그 안의 태스크 */
export interface StepWithTasks extends Step {
  tasks: Task[]
}

/** 목차 순서 변경 요청: 코스의 모든 스텝을 원하는 순서대로, 각 스텝의 모든 태스크도 순서대로 담는다 */
export interface OutlineOrder {
  steps: { id: string; taskIds: string[] }[]
}
