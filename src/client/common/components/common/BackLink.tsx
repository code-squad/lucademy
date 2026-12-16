import { ArrowLeft, ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'

const backClass = 'flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground no-underline hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

// 화면 맨 위 '← 이전 화면' 링크. 모든 하위 화면이 같은 모양으로 쓴다.
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={backClass}>
      <ChevronLeft className="size-4" />
      {children}
    </a>
  )
}

// 제목 왼쪽에 붙는 '←' 아이콘 버튼. 페이지를 옮기지 않고 화면 안에서 한 단계 되돌아갈 때(예: 태스크 패널 닫기).
// 글자 없이 아이콘만 있으므로 label이 화면 읽기 이름과 마우스를 올렸을 때 설명이 된다.
export function BackIconButton({ onClick, label, className }: { onClick: () => void; label: string; className?: string }) {
  return (
    <Button variant="ghost" size="icon-sm" onClick={onClick} aria-label={label} title={`${label} (Esc)`} className={cn('shrink-0 text-muted-foreground hover:text-foreground', className)}>
      <ArrowLeft />
    </Button>
  )
}
