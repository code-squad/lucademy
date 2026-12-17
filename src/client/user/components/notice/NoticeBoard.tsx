import { ChevronRight } from 'lucide-react'
import type { Viewer } from '../../UserApp.tsx'
import { catalogApi } from '../../api/index.ts'
import { PinnedBadge } from '../../../common/components/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { formatDate } from '../../../common/utils/index.ts'
import { useLearnerAsync } from '../../hooks/index.ts'
import { learnNoticePath } from '../../utils/index.ts'

// 코스 화면의 공지사항 탭: 게시판 목록. 한 줄 = 공지 하나(고정 배지 · 제목 · 올린 날), 누르면 공지 화면으로 간다.
// 순서는 서버가 정한다(고정 먼저, 최근 것부터). 목차와 같은 흰 상자에 담는다.
export function NoticeBoard({ courseId, viewer }: { courseId: string; viewer: Viewer }) {
  const notices = useLearnerAsync(viewer, () => catalogApi.notices(courseId), [courseId])

  if (notices.error && !notices.notFound) {
    return <p className="text-destructive">공지를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({notices.error})</p>
  }
  return (
    <section aria-label="공지 목록" className="overflow-hidden rounded-xl border bg-card text-card-foreground">
      {notices.loading && (
        <div aria-busy="true" aria-label="공지 불러오는 중" className="flex flex-col gap-4 px-5 py-4">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      )}
      {notices.data?.length === 0 && <p className="px-5 py-4 text-muted-foreground">아직 공지가 없어요.</p>}
      {notices.data && notices.data.length > 0 && (
        <ul className="divide-y">
          {notices.data.map((n) => (
            <li key={n.id}>
              <a
                href={learnNoticePath(courseId, n.id)}
                className="group flex items-center gap-3 px-5 py-3.5 text-foreground no-underline transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-none"
              >
                {n.pinned && <PinnedBadge />}
                <span className="min-w-0 flex-1 truncate">{n.title}</span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{formatDate(n.createdAt)}</span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
