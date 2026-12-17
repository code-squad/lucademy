import type { Viewer } from '../../UserApp.tsx'
import { catalogApi } from '../../api/index.ts'
import { BackLink, MarkdownView, PageHeader, SkeletonText, TaskPager } from '../../components/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { useLearnerAsync } from '../../hooks/index.ts'
import { learnCoursePath } from '../../utils/index.ts'

// /courses/:courseId/tasks/:taskId — 태스크 하나를 읽는 화면. 이 코스에 수강 승인된 수강생만 본다.
// 승인 전이면(서버 403) 코스 화면에서 수강신청하라고 안내한다.
// 머리(코스로 돌아가기 · 어느 스텝인지 · 제목)는 다른 페이지처럼 페이지 너비를 쓰고,
// 본문과 이전·다음 태스크만 읽기 좋은 너비(--reading-width)로 줄여 가운데에 둔다.
// 글자는 관리자 태스크 화면과 같은 읽기 글자(.reading-title, .markdown)를 쓴다.
export function TaskPage({ courseId, taskId, viewer }: { courseId: string; taskId: string; viewer: Viewer }) {
  const detail = useLearnerAsync(viewer, () => catalogApi.task(courseId, taskId), [courseId, taskId])

  if (!viewer) return null
  if (detail.forbidden) {
    return (
      <PageHeader
        title="수강생만 볼 수 있어요"
        description={<>이 코스를 수강신청하고 승인을 받으면 태스크를 볼 수 있어요. <a href={learnCoursePath(courseId)} className="text-primary">코스로 가기</a></>}
      />
    )
  }
  if (detail.notFound) {
    return (
      <PageHeader
        title="없는 태스크예요"
        description={<>지워졌거나 주소가 틀렸어요. <a href={learnCoursePath(courseId)} className="text-primary">코스 목차</a>에서 다시 골라 주세요.</>}
      />
    )
  }

  const d = detail.data
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-3 border-b pb-6">
        <BackLink href={learnCoursePath(courseId)}>{d?.course.title ?? '코스 목차'}</BackLink>
        <p className="text-sm font-semibold text-accent-foreground">
          {d ? <>스텝 {d.step.number}. {d.step.title}</> : <SkeletonText className="w-32" />}
        </p>
        <h1 className="reading-title">{d ? d.task.title : <SkeletonText className="w-2/3" />}</h1>
      </header>

      <div className="mx-auto flex w-full max-w-(--reading-width) flex-col gap-8">
        {detail.error && (
          <p className="text-destructive">태스크를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({detail.error})</p>
        )}
        {detail.loading && (
          <div aria-busy="true" aria-label="태스크 불러오는 중" className="flex flex-col gap-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}
        {d && (
          <>
            {d.task.content.trim() ? (
              <MarkdownView source={d.task.content} />
            ) : (
              <p className="text-muted-foreground">아직 내용이 준비되지 않았어요.</p>
            )}
            <div className="border-t pt-8">
              <TaskPager courseId={courseId} prev={d.prev} next={d.next} />
            </div>
          </>
        )}
      </div>
    </article>
  )
}
