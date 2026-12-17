import { ChevronRight, FileText } from 'lucide-react'
import type { Course } from '../../../../shared/models/index.ts'
import { syllabusEditPath } from '../../utils/index.ts'

// 목차 위, 코스 제목 바로 아래의 '강의계획서' 줄. 누르면 강의계획서 편집 페이지로 간다.
// 코스마다 하나뿐인 문서라 목차(스텝·태스크)와 나란히 두지 않고 코스 제목에 붙여 둔다.
export function SyllabusLink({ course }: { course: Course }) {
  const written = course.syllabus.trim() !== ''
  return (
    <a
      href={syllabusEditPath(course.id)}
      className="group flex items-center gap-3 rounded-lg border px-3 py-2.5 text-foreground no-underline transition-colors hover:bg-muted"
    >
      <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="font-medium">강의계획서</span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
        {written ? `${course.syllabus.length.toLocaleString()}자` : '아직 없어요'}
      </span>
      <span className="flex shrink-0 items-center text-[13px] text-muted-foreground group-hover:text-foreground">
        {written ? '수정' : '작성'}
        <ChevronRight className="size-4" aria-hidden="true" />
      </span>
    </a>
  )
}
