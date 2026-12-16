import type { Task } from './task.ts'

export interface Step {
  id: string
  courseId: string
  title: string
  order: number
}

/** 목차용: 스텝과 그 안의 태스크 */
export interface StepWithTasks extends Step {
  tasks: Task[]
}
