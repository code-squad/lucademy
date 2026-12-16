import { type FormEvent, useState } from 'react'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { MarkdownEditor } from '../../../common/components/markdown/MarkdownEditor.tsx'

// 스텝·태스크 추가·수정 폼. content를 넘기면(태스크) 내용 칸도 나온다. 추가할 때는 빈 값('')을 넘긴다.
// onSave가 저장을 맡고, 실패하면 오류를 던진다. 저장한 뒤의 이동도 onSave에서 한다.
export function ContentForm({ title: initialTitle, content: initialContent, submitLabel = '저장', onSave, cancelHref }: {
  title: string
  content?: string
  submitLabel?: string
  onSave: (values: { title: string; content: string }) => Promise<void>
  cancelHref: string
}) {
  const [title, setTitle] = useState(initialTitle)
  const [content, setContent] = useState(initialContent ?? '')
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleMissing = title.trim() === ''
  const changed = title.trim() !== initialTitle || content !== (initialContent ?? '')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (saving || titleMissing || !changed) return
    setSaving(true)
    setError(null)
    try {
      await onSave({ title: title.trim(), content })
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="content-title">제목</Label>
        <Input
          id="content-title"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setTouched(true) }}
          aria-invalid={(touched && titleMissing) || undefined}
          autoFocus
        />
        {touched && titleMissing && <p className="text-[13px] text-destructive">제목을 입력해 주세요.</p>}
      </div>

      {initialContent !== undefined && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="content-body">내용</Label>
          <MarkdownEditor id="content-body" value={content} onChange={setContent} />
        </div>
      )}

      {error && <p className="text-sm text-destructive">저장하지 못했어요. ({error})</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving || titleMissing || !changed}>
          {saving ? '저장하는 중...' : submitLabel}
        </Button>
        <Button asChild variant="outline">
          <a href={cancelHref} className="no-underline">취소</a>
        </Button>
      </div>
    </form>
  )
}
