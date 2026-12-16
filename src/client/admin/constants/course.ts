import type { CourseStatus } from '../../../shared/models/index.ts'

export const statusLabel: Record<CourseStatus, string> = {
  draft: '초안',
  published: '공개',
}
