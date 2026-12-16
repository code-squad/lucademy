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
