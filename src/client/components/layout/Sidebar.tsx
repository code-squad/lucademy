import { ListOrdered, LogOut, Settings, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { adminApi } from '../../api/index.ts'
import { adminHomePath, adminLoginPath, usersPath } from '../../utils/index.ts'

// 왼쪽 메뉴. 모든 관리자 화면에 똑같이 나온다. 맨 아래에 로그인한 관리자와 로그아웃 버튼이 있다.
export function Sidebar({ adminId }: { adminId: string }) {
  async function logout() {
    await adminApi.logout().catch(() => {})
    window.location.assign(adminLoginPath())
  }

  // 지금 주소로 어느 메뉴에 있는지 고른다. 수강생 화면이 아니면 모두 콘텐츠 쪽 화면이다.
  const { pathname } = window.location
  const onUsers = pathname === usersPath() || pathname.startsWith(`${usersPath()}/`)

  return (
    <aside className="flex flex-col gap-8 border-b border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground md:w-58 md:shrink-0 md:border-r md:border-b-0">
      <a href={adminHomePath()} className="flex items-center gap-2.5 px-2 no-underline">
        <span className="flex flex-col leading-tight">
          <span className="text-base font-bold">Lucademy</span>
          <span className="text-xs text-muted-foreground">관리자</span>
        </span>
      </a>

      <nav aria-label="관리자 메뉴" className="flex flex-col gap-1">
        <NavItem href={adminHomePath()} icon={<ListOrdered />} active={!onUsers}>콘텐츠</NavItem>
        <NavItem href={usersPath()} icon={<Users />} active={onUsers}>수강생</NavItem>
      </nav>

      <div className="flex items-center justify-between gap-2 border-t border-sidebar-border px-2 pt-4 md:mt-auto">
        <button
          type="button"
          onClick={logout}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none [&>svg]:size-4"
        >
          <LogOut />
          로그아웃
        </button>
      </div>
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