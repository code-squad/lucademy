import { X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'

/** 고른 사람들에게 할 일 하나 (버튼 하나) */
export interface PickedAction {
  key: string
  icon: ReactNode
  /** 버튼 글자. 인원이 들어간다 (예: n => `${n}명 승인`) */
  label: (count: number) => string
  /** 주면 한 번 더 묻는다 (반려·수강 취소처럼 되돌리기 번거로운 일). 누구인지 넣어 만든다. */
  confirm?: (who: string, count: number) => string
  /** 빨간 글자로 그린다 */
  destructive?: boolean
  /** 실패하면 오류를 던진다 */
  run: () => Promise<void>
}

// 고른 수강생이 있으면 표 위에 나오는 막대: "N명 선택" · 할 일 버튼들 · 선택 해제. (수강생 목록의 막대와 같은 모양)
// 첫 번째 할 일이 주요 버튼(채운 버튼)이고, 나머지는 테두리 버튼이다. 확인은 창을 띄우지 않고 막대 안에서 묻는다.
export function PickedBar({ names, actions, onClear }: {
  names: string[]
  actions: PickedAction[]
  onClear: () => void
}) {
  const [asking, setAsking] = useState<PickedAction | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const count = names.length
  const who = count <= 3 ? names.join(', ') : `${names.slice(0, 3).join(', ')} 외 ${count - 3}명`

  // 고른 사람이 바뀌면 묻던 것을 거둔다
  const pickedKey = names.join('\n')
  useEffect(() => { setAsking(null); setError(null) }, [pickedKey])
  useEffect(() => { if (asking) confirmRef.current?.focus() }, [asking])

  async function run(action: PickedAction) {
    setBusy(true)
    setError(null)
    try {
      await action.run()
      setAsking(null)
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
      onKeyDown={(e) => { if (e.key === 'Escape' && asking && !busy) setAsking(null) }}
      className={cn('flex flex-wrap items-center gap-2 border-b border-border px-5 py-2.5', asking?.destructive ? 'bg-destructive/5' : 'bg-accent')}
    >
      {asking?.confirm ? (
        <>
          <p className={cn('mr-auto text-sm', asking.destructive && 'text-destructive')}>{asking.confirm(who, count)}</p>
          <Button ref={confirmRef} size="sm" variant={asking.destructive ? 'destructive' : 'default'} disabled={busy} onClick={() => run(asking)}>
            {busy ? '처리하는 중...' : asking.label(count)}
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => setAsking(null)}>취소</Button>
        </>
      ) : (
        <>
          <p className="mr-auto text-sm font-medium" aria-live="polite">{count}명 선택</p>
          {actions.map((action, i) => (
            <Button
              key={action.key}
              size="sm"
              variant={i === 0 && !action.destructive ? 'default' : 'outline'}
              disabled={busy}
              onClick={() => (action.confirm ? setAsking(action) : run(action))}
              className={cn(action.destructive && 'text-destructive hover:text-destructive')}
            >
              {action.icon}
              {action.label(count)}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={onClear} disabled={busy} aria-label="선택 해제">
            <X />
          </Button>
        </>
      )}
      {error && <p role="alert" className="w-full text-sm text-destructive">하지 못했어요. ({error})</p>}
    </div>
  )
}
