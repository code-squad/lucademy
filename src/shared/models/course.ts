export type CourseStatus = 'draft' | 'published'

export interface Course {
  id: string
  title: string
  description: string
  status: CourseStatus
  order: number
  createdAt: string
}

/** 코스 정보 수정 요청에 담을 수 있는 값. 넣은 것만 바뀐다. */
export type CourseUpdate = Partial<Pick<Course, 'title' | 'description' | 'status'>>

/**
 * 사용자 화면의 코스 목록에 보여줄 값. 공개(published) 코스만, 관리용 값(상태·순서)은 뺀다.
 * 스텝·태스크 수는 목록에서 코스 크기를 짐작하게 해 준다.
 */
export interface CourseSummary {
  id: string
  title: string
  description: string
  stepCount: number
  taskCount: number
}
