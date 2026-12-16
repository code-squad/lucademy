import { ChevronRight } from 'lucide-react'
import type { CourseSummary } from '../../../../shared/models/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { SkeletonText } from '../../../common/components/index.ts'

const card = 'flex w-full flex-col gap-3 rounded-xl border bg-card p-6 text-card-foreground'

// 코스 목록의 한 칸: 제목, 설명(두 줄까지), 스텝·태스크 수. 칸 전체가 링크다.
export function CourseCard({ course, href }: { course: CourseSummary; href: string }) {
  return (
    <a
      href={href}
      className={`${card} group no-underline transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg leading-snug font-bold">{course.title}</h2>
        <ChevronRight aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      {course.description && <p className="line-clamp-2 text-muted-foreground">{course.description}</p>}
      <p className="mt-auto pt-1 text-sm text-muted-foreground">
        스텝 {course.stepCount}개, 태스크 {course.taskCount}개
      </p>
    </a>
  )
}

// 불러오는 동안: 카드와 같은 크기의 빈 칸
export function CourseCardSkeleton() {
  return (
    <div aria-hidden="true" className={card}>
      <div className="text-lg leading-snug"><SkeletonText className="w-1/2" /></div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="pt-1 text-sm"><SkeletonText className="w-28" /></div>
    </div>
  )
}
