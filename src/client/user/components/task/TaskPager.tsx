import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { TaskRef } from '../../../../shared/models/index.ts'
import { learnCoursePath, learnTaskPath } from '../../utils/index.ts'

const box = 'flex min-w-0 flex-col gap-1 rounded-xl border bg-card px-5 py-4 no-underline transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

// 태스크 본문 아래의 이전·다음 이동. 목차 순서대로 스텝을 넘어 이어진다.
// 마지막 태스크면 다음 자리에 코스 목차로 돌아가는 링크를 둔다.
export function TaskPager({ courseId, prev, next }: { courseId: string; prev: TaskRef | null; next: TaskRef | null }) {
  return (
    <nav aria-label="이전·다음 태스크" className="grid gap-3 sm:grid-cols-2">
      {prev ? (
        <a href={learnTaskPath(courseId, prev.id)} className={box} rel="prev">
          <span className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft aria-hidden="true" className="size-4" />이전</span>
          <span className="truncate font-semibold text-foreground">{prev.title}</span>
        </a>
      ) : (
        <span className="max-sm:hidden" />
      )}
      {next ? (
        <a href={learnTaskPath(courseId, next.id)} className={`${box} sm:items-end sm:text-right`} rel="next">
          <span className="flex items-center gap-1 text-sm text-muted-foreground">다음<ArrowRight aria-hidden="true" className="size-4" /></span>
          <span className="max-w-full truncate font-semibold text-foreground">{next.title}</span>
        </a>
      ) : (
        <a href={learnCoursePath(courseId)} className={`${box} sm:items-end sm:text-right`}>
          <span className="text-sm text-muted-foreground">마지막 태스크예요</span>
          <span className="font-semibold text-foreground">코스 목차로 돌아가기</span>
        </a>
      )}
    </nav>
  )
}
