import { ChevronRight } from 'lucide-react'
import type { Notice } from '../../../../shared/models/index.ts'
import { formatDate } from '../../../common/utils/index.ts'
import { noticeEditPath } from '../../utils/index.ts'
import { PinnedBadge } from '../../../common/components/index.ts'

// 관리자 화면의 공지 목록. 한 줄 = 공지 하나, 누르면 수정 페이지로 간다. 순서는 서버가 정한다(고정 먼저, 최근 것부터).
export function NoticeList({ courseId, notices }: { courseId: string; notices: Notice[] }) {
  return (
    <ul aria-label="공지 목록" className="divide-y">
      {notices.map((n) => (
        <li key={n.id}>
          <a
            href={noticeEditPath(courseId, n.id)}
            className="group flex items-center gap-3 px-5 py-4 text-foreground no-underline transition-colors hover:bg-muted"
          >
            {n.pinned && <PinnedBadge />}
            <span className="min-w-0 flex-1 truncate font-semibold">{n.title}</span>
            <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">
              {formatDate(n.createdAt)}
              {n.updatedAt !== n.createdAt && ' (수정됨)'}
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}
