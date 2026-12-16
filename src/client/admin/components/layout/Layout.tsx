import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar.tsx'

// 모든 관리자 화면의 틀: 왼쪽 메뉴 + 오른쪽 본문
export function Layout({ adminId, children }: { adminId: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar adminId={adminId} />
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  )
}
