export type CourseStatus = 'draft' | 'published'

export interface Course {
  id: string
  title: string
  description: string
  status: CourseStatus
  order: number
  createdAt: string
}
