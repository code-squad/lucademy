import { type FormEvent, useEffect, useState } from 'react'
import type { Viewer } from '../UserApp.tsx'
import { catalogApi, sessionApi } from '../api/index.ts'
import { BackLink, Panel } from '../components/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { useAsync } from '../../common/hooks/index.ts'
import { courseIdOf, homePath, safeNext } from '../utils/index.ts'

// /login — 수강생 로그인 화면. 관리자에게 받은 아이디와 비밀번호를 쓴다.
// 코스를 눌러 왔으면(?next=/courses/:id) 어떤 코스로 가는지 알려주고, 로그인하면 그 화면으로 간다(없으면 첫 화면).
// 이미 로그인했으면 폼을 보여주지 않고 바로 넘어간다.
export function LoginPage({ viewer }: { viewer: Viewer }) {
  const next = safeNext(new URLSearchParams(window.location.search).get('next'))
  const courseId = courseIdOf(next)
  const { data: courses } = useAsync(() => (courseId ? catalogApi.list() : Promise.resolve([])), [courseId])
  const course = courses?.find((c) => c.id === courseId)

  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (viewer) window.location.replace(next)
  }, [viewer, next])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (submitting || !id.trim() || !password) return
    setSubmitting(true)
    setError(null)
    try {
      await sessionApi.login(id, password)
      window.location.replace(next)
    } catch (err) {
      setError((err as Error).message)
      setPassword('')
      setSubmitting(false)
    }
  }

  if (viewer) return null

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-sidebar px-5 py-10">
      <Panel aria-labelledby="login-title" className="w-full max-w-sm p-8">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <a href={homePath()} className="w-fit text-sm font-bold text-primary no-underline">Lucademy</a>
            <h1 id="login-title" className="text-2xl leading-tight font-bold tracking-tight">로그인</h1>
            <p className="text-sm text-muted-foreground">
              {course
                ? <>로그인하면 <b className="font-semibold text-foreground">{course.title}</b> 코스를 시작해요.</>
                : '관리자에게 받은 아이디와 비밀번호를 입력하세요.'}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="login-id">아이디</Label>
              <Input
                id="login-id"
                value={id}
                onChange={(e) => setId(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="login-password">비밀번호</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : undefined}
                required
              />
            </div>
          </div>

          {error && <p id="login-error" role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={submitting || !id.trim() || !password}>
            {submitting ? '확인하는 중...' : '로그인'}
          </Button>
        </form>
      </Panel>
      <BackLink href={homePath()}>코스 목록</BackLink>
    </main>
  )
}
