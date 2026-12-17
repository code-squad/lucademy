import { type FormEvent, useEffect, useRef, useState } from 'react'
import { MIN_PASSWORD_LENGTH } from '../../../shared/models/index.ts'
import type { Viewer } from '../UserApp.tsx'
import { sessionApi } from '../api/index.ts'
import { PageHeader, Panel } from '../components/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { loginPath, mePath } from '../utils/index.ts'

// /me — 마이페이지. 로그인한 수강생만 본다(아니면 로그인 화면으로 보내고, 로그인하면 여기로 돌아온다).
// 지금은 내 계정(이름·아이디, 읽기만)과 비밀번호 변경만 있다. 이름·아이디는 관리자가 정한다.
export function MyPage({ viewer }: { viewer: Viewer }) {
  useEffect(() => {
    if (viewer === null) window.location.replace(loginPath(mePath()))
  }, [viewer])

  if (!viewer) return null
  return (
    <>
      <PageHeader title="마이페이지" />
      <Panel aria-labelledby="account-title" className="max-w-md p-6">
        <h2 id="account-title" className="mb-4 text-lg font-bold">내 계정</h2>
        <dl className="grid grid-cols-[5rem_1fr] gap-y-2 text-sm">
          <dt className="text-muted-foreground">이름</dt>
          <dd>{viewer.name}</dd>
          <dt className="text-muted-foreground">아이디</dt>
          <dd><code className="text-[13px]">{viewer.loginId}</code></dd>
        </dl>
        <p className="mt-4 text-sm text-muted-foreground">이름과 아이디는 관리자에게 바꿔 달라고 해 주세요.</p>
      </Panel>
      <PasswordForm />
    </>
  )
}

// 비밀번호 변경: 지금 비밀번호 · 새 비밀번호 · 새 비밀번호 확인
function PasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const doneRef = useRef<HTMLParagraphElement>(null)

  // 화면에서 미리 알 수 있는 문제 (서버도 같은 규칙으로 한 번 더 본다)
  const tooShort = next !== '' && next.length < MIN_PASSWORD_LENGTH
  const mismatch = confirm !== '' && next !== confirm
  const ready = current !== '' && next.length >= MIN_PASSWORD_LENGTH && next === confirm

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!ready || busy) return
    setBusy(true)
    setError(null)
    setDone(false)
    try {
      await sessionApi.changePassword(current, next)
      setCurrent('')
      setNext('')
      setConfirm('')
      setDone(true)
      requestAnimationFrame(() => doneRef.current?.focus())
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel aria-labelledby="password-title" className="max-w-md p-6">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="password-title" className="text-lg font-bold">비밀번호 변경</h2>
          <p className="text-sm text-muted-foreground">바꾸면 다른 기기에서 로그인한 곳은 로그아웃돼요.</p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="pw-current">지금 비밀번호</Label>
          <Input id="pw-current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pw-new">새 비밀번호</Label>
          <Input
            id="pw-new"
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
            aria-invalid={tooShort || undefined}
            aria-describedby="pw-new-hint"
            required
          />
          <p id="pw-new-hint" className={tooShort ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>
            {MIN_PASSWORD_LENGTH}자 이상
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pw-confirm">새 비밀번호 확인</Label>
          <Input
            id="pw-confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            aria-invalid={mismatch || undefined}
            aria-describedby={mismatch ? 'pw-confirm-error' : undefined}
            required
          />
          {mismatch && <p id="pw-confirm-error" className="text-sm text-destructive">새 비밀번호와 같지 않아요.</p>}
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {done && <p ref={doneRef} tabIndex={-1} role="status" className="text-sm font-medium text-primary outline-none">비밀번호를 바꿨어요.</p>}

        <Button type="submit" disabled={!ready || busy} className="self-start">
          {busy ? '바꾸는 중...' : '비밀번호 변경'}
        </Button>
      </form>
    </Panel>
  )
}
