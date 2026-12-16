import type { ComponentProps } from 'react'
import { cn } from '@/common/lib/utils'

// 본문 안의 흰 상자. 표, 목차, 정보 묶음은 모두 이 상자 안에 둔다.
export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn('min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground', className)}
      {...props}
    />
  )
}
