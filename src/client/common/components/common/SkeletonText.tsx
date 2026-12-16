import { cn } from '@/common/lib/utils'

/**
 * 글자 한 줄 자리에 쓰는 스켈레톤.
 * 보이지 않는 글자 한 칸으로 "그 자리 글꼴의 한 줄 높이"를 그대로 차지하고,
 * 막대는 그 위에 겹쳐 그린다. 그래서 글자 크기나 줄 간격이 바뀌어도
 * 데이터가 들어오는 순간 높이가 변하지 않는다.
 * - 막대 길이: className (예: <SkeletonText className="w-28" />)
 * - 글자 크기: 감싸는 요소의 글자 크기를 따른다
 * span으로 만들어서 h1, p 같은 글자 요소 안에도 넣을 수 있다.
 */
export function SkeletonText({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className="relative block select-none">
      <span className="invisible">&nbsp;</span>
      {/* 모양은 shadcn Skeleton(components/ui/skeleton.tsx)과 같다 */}
      <span
        data-slot="skeleton"
        className={cn('absolute inset-y-[0.2lh] left-0 animate-pulse rounded-sm bg-muted', className)}
      />
    </span>
  )
}
