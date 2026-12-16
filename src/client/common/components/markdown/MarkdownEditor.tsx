import { Columns2 } from 'lucide-react'
import { type UIEvent, useId, useRef, useState } from 'react'
import { Textarea } from '@/common/components/ui/textarea'
import { cn } from '@/common/lib/utils'
import { MarkdownView } from './MarkdownView.tsx'

type Mode = 'write' | 'preview'
const tabs: { mode: Mode; label: string }[] = [
  { mode: 'write', label: '작성' },
  { mode: 'preview', label: '미리보기' },
]

// 나란히 보기를 켜 두면 다음에 편집기를 열 때도 켜진 채로 연다
const SPLIT_KEY = 'lucademy:markdown-split'
const readSplit = () => {
  try { return localStorage.getItem(SPLIT_KEY) === '1' } catch { return false }
}
const saveSplit = (on: boolean) => {
  try { localStorage.setItem(SPLIT_KEY, on ? '1' : '0') } catch { /* 저장 못 해도 괜찮다 */ }
}

const placeholder = '## 소제목\n\n본문을 쓰세요. **굵게**, `코드`, - 목록 등을 쓸 수 있어요.'
const emptyPreview = <p className="text-sm text-muted-foreground">미리 볼 내용이 없어요.</p>

// 마크다운 편집기.
// - 기본: '작성'과 '미리보기' 탭을 오간다.
// - 나란히 보기(오른쪽 위 아이콘): 왼쪽에 쓰면 오른쪽에 바로 보인다. 왼쪽을 스크롤하면 오른쪽도 같은 비율로 따라온다.
//   이때 바깥 패널이 넓어지도록 data-split을 붙인다(ContentFormView의 has-[[data-split]] 참고).
// 미리보기는 태스크 내용 패널과 같은 MarkdownView를 쓰므로 보이는 모양이 같다.
export function MarkdownEditor({ id, value, onChange }: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  const [mode, setMode] = useState<Mode>('write')
  const [split, setSplit] = useState(readSplit)
  const panelId = useId()
  const previewRef = useRef<HTMLDivElement>(null)

  function toggleSplit() {
    setSplit((on) => {
      saveSplit(!on)
      return !on
    })
    setMode('write')
  }

  // 작성 칸에서 스크롤한 비율만큼 미리보기도 스크롤한다
  function syncScroll(e: UIEvent<HTMLTextAreaElement>) {
    const preview = previewRef.current
    if (!preview) return
    const t = e.currentTarget
    const ratio = t.scrollTop / Math.max(1, t.scrollHeight - t.clientHeight)
    preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight)
  }

  const textarea = (
    <Textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onScroll={split ? syncScroll : undefined}
      placeholder={placeholder}
      className={cn(
        'rounded-none border-0 font-mono text-sm leading-6 shadow-none focus-visible:ring-0',
        split ? 'h-full min-h-80 resize-none' : 'min-h-80 resize-y',
      )}
    />
  )

  return (
    <div data-split={split || undefined} className="flex flex-col overflow-hidden rounded-lg border">
      <div className="flex min-h-10 items-center gap-1 border-b bg-muted p-1">
        {/* 나란히 보기 중에는 둘 다 보이므로 탭을 비활성화한다 */}
        <div role="tablist" aria-label="편집 모드" className="flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.mode}
              type="button"
              role="tab"
              disabled={split}
              aria-selected={!split && mode === t.mode}
              aria-controls={split ? undefined : panelId}
              onClick={() => setMode(t.mode)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1 text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
                !split && mode === t.mode && 'bg-card font-medium text-foreground shadow-xs',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleSplit}
          aria-pressed={split}
          aria-label="나란히 보기"
          title={split ? '나란히 보기 끄기' : '나란히 보기: 작성하면서 바로 미리보기'}
          className={cn(
            'ml-auto flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 max-lg:hidden [&>svg]:size-4',
            split && 'bg-card text-foreground shadow-xs',
          )}
        >
          <Columns2 aria-hidden="true" />
        </button>
      </div>

      {split ? (
        // 두 칸의 높이를 맞추고 각자 스크롤한다. 좁은 화면에서는 위아래로 쌓는다.
        <div className="grid lg:h-[min(70vh,40rem)] lg:grid-cols-2">
          <div className="min-h-0">{textarea}</div>
          <div
            ref={previewRef}
            aria-label="미리보기"
            role="region"
            className="min-h-0 overflow-y-auto border-t p-5 lg:border-t-0 lg:border-l"
          >
            {value.trim() ? <MarkdownView source={value} /> : emptyPreview}
          </div>
        </div>
      ) : (
        <div id={panelId} role="tabpanel">
          {mode === 'write' ? textarea : (
            <div className="min-h-80 p-4">{value.trim() ? <MarkdownView source={value} /> : emptyPreview}</div>
          )}
        </div>
      )}
    </div>
  )
}
