import { type ReactNode, useState } from 'react'
import { Button } from '@/common/components/ui/button'
import type { Viewer } from '../../UserApp.tsx'
import { sessionApi } from '../../api/index.ts'
import { homePath, loginPath, mePath } from '../../utils/index.ts'

// 사용자 화면의 틀: 위쪽 띠(Lucademy · 로그인 상태, 이름을 누르면 마이페이지) + 가운데 본문. 관리자 화면과 같은 색·글꼴 토큰을 쓴다.
export function UserLayout({ viewer, children }: { viewer: Viewer; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-5 md:px-8">
          <a href={homePath()} className="text-lg font-bold tracking-tight text-primary no-underline">Lucademy</a>
          {/* 확인하는 동안은 비워 둔다 (로그인 버튼이 잠깐 보였다가 이름으로 바뀌지 않게) */}
          {viewer === null && (
            <Button asChild variant="outline">
              <a href={loginPath(location.pathname === homePath() ? undefined : location.pathname)} className="no-underline">로그인</a>
            </Button>
          )}
          {viewer && <SignedIn name={viewer.name} />}
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-10 md:px-8 md:py-14">{children}</main>
    </div>
  )
}

function SignedIn({ name }: { name: string }) {
  const [busy, setBusy] = useState(false)

  async function logout() {
    setBusy(true)
    try {
      await sessionApi.logout()
    } finally {
      window.location.assign(homePath())
    }
  }

  return (
    <div className="flex items-center gap-3">
      <a href={mePath()} title="마이페이지" className="rounded-md px-2 py-1 text-sm text-foreground no-underline hover:bg-accent">
        <b className="font-semibold">{name}</b>님
      </a>
      <Button variant="ghost" size="sm" onClick={logout} disabled={busy}>
        {busy ? '로그아웃 중...' : '로그아웃'}
      </Button>
    </div>
  )
}
