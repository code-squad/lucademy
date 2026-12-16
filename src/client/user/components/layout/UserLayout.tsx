import type { ReactNode } from 'react'
import { Button } from '@/common/components/ui/button'
import { homePath, loginPath } from '../../utils/index.ts'

// 사용자 화면의 틀: 위쪽 띠(Lucademy · 로그인) + 가운데 본문. 관리자 화면과 같은 색·글꼴 토큰을 쓴다.
export function UserLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 md:px-8">
          <a href={homePath()} className="text-lg font-bold tracking-tight text-primary no-underline">Lucademy</a>
          <Button asChild variant="outline">
            <a href={loginPath()} className="no-underline">로그인</a>
          </Button>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-10 md:px-8 md:py-14">{children}</main>
    </div>
  )
}
