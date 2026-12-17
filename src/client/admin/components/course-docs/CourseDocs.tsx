import { ChevronRight, FileText, Megaphone, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Course } from '../../../../shared/models/index.ts'
import { enrollmentsApi, noticesApi } from '../../api/index.ts'
import { useAsync } from '../../../common/hooks/index.ts'
import { enrollmentsPath, noticesPath, syllabusEditPath } from '../../utils/index.ts'

// 목차 위, 코스 제목 바로 아래의 줄들: 강의계획서 · 공지사항 · 코스 수강생(수강신청 수도 함께).
// 스텝·태스크처럼 순서가 있는 학습 내용이 아니라 코스에 딸린 문서라서 목차와 나눠 코스 제목에 붙여 둔다.
// 줄을 누르면 그 문서의 페이지로 간다. 새 문서 종류도 DocLink 한 줄로 붙인다.
export function CourseDocs({ course }: { course: Course }) {
  const notices = useAsync(() => noticesApi.list(course.id), [course.id])
  const enrolled = useAsync(() => enrollmentsApi.list(course.id), [course.id])
  const members = enrolled.data?.filter((e) => e.status === 'approved').length ?? 0
  const requests = enrolled.data?.filter((e) => e.status === 'pending').length ?? 0
  const written = course.syllabus.trim() !== ''
  const pinned = notices.data?.filter((n) => n.pinned).length ?? 0

  return (
    <ul aria-label="코스 문서와 수강생" className="flex flex-col gap-2">
      <li>
        <DocLink
          href={syllabusEditPath(course.id)}
          icon={<FileText />}
          label="강의계획서"
          summary={written ? `${course.syllabus.length.toLocaleString()}자` : '아직 없어요'}
          action={written ? '수정' : '작성'}
        />
      </li>
      <li>
        <DocLink
          href={noticesPath(course.id)}
          icon={<Megaphone />}
          label="공지사항"
          summary={
            notices.error ? '불러오지 못했어요'
              : !notices.data ? '…'
                : notices.data.length === 0 ? '아직 없어요'
                  : `${notices.data.length}개${pinned ? `, 고정 ${pinned}개` : ''}`
          }
          action="관리"
        />
      </li>
      <li>
        <DocLink
          href={enrollmentsPath(course.id)}
          icon={<Users />}
          label="코스 수강생"
          summary={
            enrolled.error ? '불러오지 못했어요'
              : !enrolled.data ? '…'
                : members + requests === 0 ? '아직 없어요'
                  : `${members}명${requests ? `, 수강신청 ${requests}명` : ''}`
          }
          action="관리"
        />
      </li>
    </ul>
  )
}

function DocLink({ href, icon, label, summary, action }: {
  href: string
  icon: ReactNode
  label: string
  summary: string
  action: string
}) {
  return (
    <a
      href={href}
      className="group flex items-center gap-3 rounded-lg border px-3 py-2.5 text-foreground no-underline transition-colors hover:bg-muted [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground"
    >
      {icon}
      <span className="font-medium">{label}</span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">{summary}</span>
      <span className="flex shrink-0 items-center text-[13px] text-muted-foreground group-hover:text-foreground">
        {action}
        <ChevronRight className="size-4" aria-hidden="true" />
      </span>
    </a>
  )
}
