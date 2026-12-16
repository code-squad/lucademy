import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'

// 화면 맨 위 '← 이전 화면' 링크. 모든 하위 화면이 같은 모양으로 쓴다.
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="flex w-fit items-center gap-1 text-sm text-muted-foreground no-underline hover:text-foreground">
      <ChevronLeft className="size-4" />
      {children}
    </a>
  )
}
