import type { ReactNode } from 'react'

// 모든 화면 맨 위에 쓰는 제목 영역: 제목, 한 줄 설명, (있으면) 주요 버튼
export function PageHeader({ title, description, action }: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="flex flex-wrap items-center gap-2 text-[28px] leading-tight font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
  )
}
