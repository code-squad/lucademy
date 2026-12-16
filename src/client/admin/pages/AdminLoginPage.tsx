import { type FormEvent, useEffect, useState } from 'react'
import { adminApi } from '../api/index.ts'
import { Panel } from '../components/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { safeAdminNext } from '../utils/index.ts'

// /a/login — .env의 관리자 아이디·비밀번호로 로그인한다. 왼쪽 메뉴 없이 가운데 상자 하나만 보인다.
// 로그인하면 ?next= 의 화면(없으면 콘텐츠)으로 간다. 이미 로그인되어 있으면 바로 넘어간다.
export function AdminLoginPage() {
  const next = safeAdminNext(new URLSearchParams(window.location.search).get('next'))
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    adminApi.session().then(() => window.location.replace(next), () => {})
  }, [next])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (submitting || !id.trim() || !password) return
    setSubmitting(true)
    setError(null)
    try {
      await adminApi.login(id, password)
      window.location.replace(next)
    } catch (err) {
      setError((err as Error).message)
      setPassword('')
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-sidebar px-5 py-10">
      <Panel aria-labelledby="admin-login-title" className="w-full max-w-sm p-8">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-bold">Lucademy</span>
            <h1 id="admin-login-title" className="text-2xl leading-tight font-bold tracking-tight">관리자 로그인</h1>
            <p className="text-sm text-muted-foreground">설정할 때 정한 관리자 아이디와 비밀번호를 입력하세요.</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="admin-id">아이디</Label>
              <Input id="admin-id" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoFocus required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="admin-password">비밀번호</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'admin-login-error' : undefined}
                required
              />
            </div>
          </div>

          {error && <p id="admin-login-error" role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={submitting || !id.trim() || !password}>
            {submitting ? '확인하는 중...' : '로그인'}
          </Button>
        </form>
      </Panel>
    </main>
  )
}
