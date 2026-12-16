import { ListOrdered, Settings, Users } from 'lucide-react'
import type { ReactNode } from 'react'

// 왼쪽 메뉴. 모든 관리자 화면에 똑같이 나온다.
export function Sidebar() {
  return (
    <aside className="flex flex-col gap-8 border-b border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground md:w-58 md:shrink-0 md:border-r md:border-b-0">
      <a href="/" className="flex items-center gap-2.5 px-2 no-underline">
        <LogoMark />
        <span className="flex flex-col leading-tight">
          <span className="text-base font-bold">Lucademy</span>
          <span className="text-xs text-muted-foreground">관리자</span>
        </span>
      </a>

      <nav aria-label="관리자 메뉴" className="flex flex-col gap-1">
        <NavItem href="/" icon={<ListOrdered />} active>콘텐츠</NavItem>
        <NavItem icon={<Users />}>수강생</NavItem>
        <NavItem icon={<Settings />}>설정</NavItem>
      </nav>
    </aside>
  )
}

function NavItem({ href, icon, active, children }: {
  href?: string
  icon: ReactNode
  active?: boolean
  children: ReactNode
}) {
  const base = 'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm [&>svg]:size-4.5'

  // 주소가 없는 메뉴는 아직 만들지 않은 기능이다.
  if (!href) {
    return (
      <span aria-disabled="true" className={`${base} text-muted-foreground`}>
        {icon}
        <span className="flex-1">{children}</span>
        <span className="text-xs">준비 중</span>
      </span>
    )
  }

  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`${base} no-underline ${
        active
          ? 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground ring-1 ring-sidebar-border'
          : 'text-muted-foreground hover:text-sidebar-foreground'
      }`}
    >
      {icon}
      {children}
    </a>
  )
}

function LogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="26" height="26" rx="8" className="fill-primary" />
      <path d="M9 9v10h10" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground" />
    </svg>
  )
}
