import { KeyRound, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'

type Pending = 'reset' | 'delete' | null

// 수강생을 고르면 표 위에 나오는 막대: 비밀번호 초기화 · 삭제 · 선택 해제.
// 되돌릴 수 없는 일이라 버튼을 한 번 더 누르게 한다. 확인은 창을 띄우지 않고 막대 안에서 묻는다.
// onReset·onDelete는 실패하면 오류를 던진다.
export function UserSelectionBar({ names, onReset, onDelete, onClear }: {
  /** 고른 수강생 이름. 확인할 때 누구인지 보여준다(검색으로 가려진 줄도 선택은 남아 있으므로). */
  names: string[]
  onReset: () => Promise<void>
  onDelete: () => Promise<void>
  onClear: () => void
}) {
  const [pending, setPending] = useState<Pending>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const count = names.length
  const who = count <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} 외 ${count - 3}명`

  // 고른 사람이 바뀌면 묻던 것을 거둔다
  const pickedKey = names.join('\n')
  useEffect(() => {
    setPending(null)
    setError(null)
  }, [pickedKey])
  useEffect(() => {
    if (pending) confirmRef.current?.focus()
  }, [pending])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      setPending(null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const question = pending === 'delete'
    ? `${who}(${count}명)을 삭제할까요? 계정이 시트에서 지워지고 되돌릴 수 없어요.`
    : `${who}(${count}명)의 비밀번호를 새로 정할까요? 지금 비밀번호로는 더 이상 로그인할 수 없어요.`

  return (
    <div
      role="region"
      aria-label="선택한 수강생"
      onKeyDown={(e) => { if (e.key === 'Escape' && pending && !busy) setPending(null) }}
      className={cn(
        'flex flex-wrap items-center gap-2 border-b border-border px-5 py-2.5',
        pending === 'delete' ? 'bg-destructive/5' : 'bg-accent',
      )}
    >
      {pending ? (
        <>
          <p className={cn('mr-auto text-sm', pending === 'delete' && 'text-destructive')}>{question}</p>
          <Button
            ref={confirmRef}
            size="sm"
            variant={pending === 'delete' ? 'destructive' : 'default'}
            disabled={busy}
            onClick={() => run(pending === 'delete' ? onDelete : onReset)}
          >
            {busy ? '처리하는 중...' : pending === 'delete' ? `${count}명 삭제` : '비밀번호 새로 정하기'}
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setPending(null)}>취소</Button>
        </>
      ) : (
        <>
          <p className="mr-auto text-sm font-medium" aria-live="polite">{count}명 선택</p>
          <Button size="sm" variant="outline" onClick={() => setPending('reset')}>
            <KeyRound />
            비밀번호 초기화
          </Button>
          <Button size="sm" variant="outline" onClick={() => setPending('delete')} className="text-destructive hover:text-destructive">
            <Trash2 />
            삭제
          </Button>
          <Button size="sm" variant="ghost" onClick={onClear} aria-label="선택 해제">
            <X />
          </Button>
        </>
      )}
      {error && <p role="alert" className="w-full text-sm text-destructive">하지 못했어요. ({error})</p>}
    </div>
  )
}
