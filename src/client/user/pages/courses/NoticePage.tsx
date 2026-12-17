import type { Viewer } from '../../UserApp.tsx'
import { catalogApi } from '../../api/index.ts'
import { BackLink, MarkdownView, PageHeader, PinnedBadge, SkeletonText } from '../../components/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { formatDate } from '../../../common/utils/index.ts'
import { useLearnerAsync } from '../../hooks/index.ts'
import { learnNoticesPath } from '../../utils/index.ts'

// /courses/:courseId/notices/:noticeId — 공지 하나. 로그인한 수강생만 본다.
// 태스크 화면과 같은 모양: 머리(공지 목록으로 · 올린 날 · 제목)는 페이지 너비, 본문만 읽기 좋은 너비로 가운데에 둔다.
export function NoticePage({ courseId, noticeId, viewer }: { courseId: string; noticeId: string; viewer: Viewer }) {
  const detail = useLearnerAsync(viewer, () => catalogApi.notice(courseId, noticeId), [courseId, noticeId])

  if (!viewer) return null
  if (detail.notFound) {
    return (
      <PageHeader
        title="없는 공지예요"
        description={<>지워졌거나 주소가 틀렸어요. <a href={learnNoticesPath(courseId)} className="text-primary">공지 목록</a>에서 다시 골라 주세요.</>}
      />
    )
  }

  const d = detail.data
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-3 border-b pb-6">
        <BackLink href={learnNoticesPath(courseId)}>{d ? `${d.course.title} 공지사항` : '공지사항'}</BackLink>
        <p className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
          {d ? (
            <>
              {d.notice.pinned && <PinnedBadge />}
              공지 · {formatDate(d.notice.createdAt)}
              {d.notice.updatedAt !== d.notice.createdAt && (
                <span className="font-normal text-muted-foreground">({formatDate(d.notice.updatedAt)} 수정)</span>
              )}
            </>
          ) : <SkeletonText className="w-32" />}
        </p>
        <h1 className="reading-title">{d ? d.notice.title : <SkeletonText className="w-2/3" />}</h1>
      </header>

      <div className="mx-auto flex w-full max-w-(--reading-width) flex-col gap-8">
        {detail.error && !detail.notFound && (
          <p className="text-destructive">공지를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({detail.error})</p>
        )}
        {detail.loading && (
          <div aria-busy="true" aria-label="공지 불러오는 중" className="flex flex-col gap-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        )}
        {d && (d.notice.content.trim() ? <MarkdownView source={d.notice.content} /> : <p className="text-muted-foreground">본문이 없는 공지예요.</p>)}
        {d && (
          <div className="border-t pt-6">
            <a href={learnNoticesPath(courseId)} className="text-primary">공지 목록으로 돌아가기</a>
          </div>
        )}
      </div>
    </article>
  )
}
