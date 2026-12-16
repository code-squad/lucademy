import { Skeleton } from '@/common/components/ui/skeleton'
import { SkeletonText } from '../../../common/components/common/SkeletonText.tsx'

// 코스 목록도 아직 없을 때: 제목 자리까지 스켈레톤
export function CourseOutlineSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-0.5">
        <div className="text-lg leading-snug"><SkeletonText className="w-1/2" /></div>
        <div className="text-[13px]"><SkeletonText className="w-1/4" /></div>
      </div>
      <OutlineSkeleton />
    </div>
  )
}

// 코스 제목은 있고 목차만 불러오는 중일 때
export function OutlineSkeleton() {
  return (
    <div aria-label="목차 불러오는 중" className="flex flex-col gap-4.5">
      {[0, 1, 2].map((k) => (
        <div key={k} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-7 shrink-0 rounded-lg" />
            <Skeleton className="h-4 w-2/5" />
          </div>
          <div className="ml-3.25 flex flex-col gap-3 border-l-2 border-muted py-1.5 pl-6.75">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3.5 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  )
}
