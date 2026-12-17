import { X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'

// 고른 수강생이 있으면 표 위에 나오는 막대: "N명 선택" · 할 일 버튼 · 선택 해제. (수강생 목록의 막대와 같은 모양)
// confirm을 주면(수강 취소처럼 되돌리기 번거로운 일) 버튼을 한 번 더 누르게 한다. 확인은 막대 안에서 묻는다.
// onAction은 실패하면 오류를 던진다.
export function PickedBar({ names, icon, label, confirm, destructive, onAction, onClear }: {
  names: string[]
  icon: ReactNode
  /** 버튼 글자. 인원이 들어간다 (예: n => `${n}명 등록`) */
  label: (count: number) => string
  /** 한 번 더 물을 말 (누구인지 넣어 만든다) */
  confirm?: (who: string, count: number) => string
  destructive?: boolean
  onAction: () => Promise<void>
  onClear: () => void
}) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const count = names.length
  const who = count <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} 외 ${count - 3}명`

  // 고른 사람이 바뀌면 묻던 것을 거둔다
  const pickedKey = names.join('\n')
  useEffect(() => { setAsking(false); setError(null) }, [pickedKey])
  useEffect(() => { if (asking) confirmRef.current?.focus() }, [asking])

  async function run() {
    setBusy(true)
    setError(null)
    try {
      await onAction()
      setAsking(false)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      role="region"
      aria-label="선택한 수강생"
      onKeyDown={(e) => { if (e.key === 'Escape' && asking && !busy) setAsking(false) }}
      className={cn('flex flex-wrap items-center gap-2 border-b border-border px-5 py-2.5', asking && destructive ? 'bg-destructive/5' : 'bg-accent')}
    >
      {asking && confirm ? (
        <>
          <p className={cn('mr-auto text-sm', destructive && 'text-destructive')}>{confirm(who, count)}</p>
          <Button ref={confirmRef} size="sm" variant={destructive ? 'destructive' : 'default'} disabled={busy} onClick={run}>
            {busy ? '처리하는 중...' : label(count)}
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setAsking(false)}>취소</Button>
        </>
      ) : (
        <>
          <p className="mr-auto text-sm font-medium" aria-live="polite">{count}명 선택</p>
          <Button
            size="sm"
            variant={destructive ? 'outline' : 'default'}
            disabled={busy}
            onClick={() => (confirm ? setAsking(true) : run())}
            className={cn(destructive && 'text-destructive hover:text-destructive')}
          >
            {icon}
            {busy ? '처리하는 중...' : label(count)}
          </Button>
          <Button size="sm" variant="ghost" onClick={onClear} disabled={busy} aria-label="선택 해제">
            <X />
          </Button>
        </>
      )}
      {error && <p role="alert" className="w-full text-sm text-destructive">하지 못했어요. ({error})</p>}
    </div>
  )
}
