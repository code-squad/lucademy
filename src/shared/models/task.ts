export interface Task {
  id: string
  stepId: string
  title: string
  content: string
  order: number
}

/** 태스크 수정 요청에 담을 수 있는 값. 넣은 것만 바뀐다. */
export type TaskUpdate = Partial<Pick<Task, 'title' | 'content'>>
