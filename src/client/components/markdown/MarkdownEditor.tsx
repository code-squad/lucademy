import { useId, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { MarkdownView } from './MarkdownView.tsx'

type Mode = 'write' | 'preview'
const tabs: { mode: Mode; label: string }[] = [
  { mode: 'write', label: '작성' },
  { mode: 'preview', label: '미리보기' },
]

// 마크다운 편집기: '작성'에서 마크다운을 쓰고, '미리보기'에서 화면에 보일 모양을 확인한다.
// 미리보기는 태스크 내용 패널과 같은 MarkdownView를 쓰므로 보이는 모양이 같다.
export function MarkdownEditor({ id, value, onChange }: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  const [mode, setMode] = useState<Mode>('write')
  const panelId = useId()

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border">
      <div role="tablist" aria-label="편집 모드" className="flex gap-1 border-b bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.mode}
            type="button"
            role="tab"
            aria-selected={mode === t.mode}
            aria-controls={panelId}
            onClick={() => setMode(t.mode)}
            className={cn(
              'cursor-pointer rounded-md px-3 py-1 text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              mode === t.mode && 'bg-card font-medium text-foreground shadow-xs',
            )}
          >
            {t.label}
          </button>
        ))}
        <span className="ml-auto self-center pr-2 text-xs text-muted-foreground">마크다운을 쓸 수 있어요</span>
      </div>

      <div id={panelId} role="tabpanel">
        {mode === 'write' ? (
          <Textarea
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={'## 소제목\n\n본문을 쓰세요. **굵게**, `코드`, - 목록 등을 쓸 수 있어요.'}
            className="min-h-80 resize-y rounded-none border-0 font-mono text-sm leading-6 shadow-none focus-visible:ring-0"
          />
        ) : (
          <div className="min-h-80 p-4">
            {value.trim() ? <MarkdownView source={value} /> : <p className="text-sm text-muted-foreground">미리 볼 내용이 없어요.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
