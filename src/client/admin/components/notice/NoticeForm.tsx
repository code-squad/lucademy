import { type FormEvent, type ReactNode, useState } from 'react'
import { NOTICE_CONTENT_MAX_LENGTH, NOTICE_TITLE_MAX_LENGTH, type NoticeInput } from '../../../../shared/models/index.ts'
import { MarkdownEditor } from '../../../common/components/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { cn } from '@/common/lib/utils'

const empty: NoticeInput = { title: '', content: '', pinned: false }

// 공지 쓰기·수정 폼: 제목 · 고정 여부 · 본문(마크다운).
// onSave가 저장을 맡고, 실패하면 오류를 던진다. 저장한 뒤의 이동도 onSave에서 한다.
// extraActions: 버튼 줄 오른쪽 끝에 붙일 것 (수정 페이지의 삭제 버튼)
export function NoticeForm({ initial = empty, submitLabel = '저장', cancelHref, onSave, extraActions }: {
  initial?: NoticeInput
  submitLabel?: string
  cancelHref: string
  onSave: (values: NoticeInput) => Promise<void>
  extraActions?: ReactNode
}) {
  const [title, setTitle] = useState(initial.title)
  const [content, setContent] = useState(initial.content)
  const [pinned, setPinned] = useState(initial.pinned)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleProblem = title.trim() === '' ? '제목을 입력해 주세요.'
    : title.trim().length > NOTICE_TITLE_MAX_LENGTH ? `제목은 ${NOTICE_TITLE_MAX_LENGTH}자까지 쓸 수 있어요.`
      : null
  const tooLong = content.length > NOTICE_CONTENT_MAX_LENGTH
  const changed = title.trim() !== initial.title || content.trimEnd() !== initial.content || pinned !== initial.pinned
  const blocked = saving || titleProblem !== null || tooLong || !changed

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (blocked) return
    setSaving(true)
    setError(null)
    try {
      await onSave({ title: title.trim(), content, pinned })
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="notice-title">제목</Label>
        <Input
          id="notice-title"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setTouched(true) }}
          aria-invalid={(touched && titleProblem !== null) || undefined}
          autoFocus
        />
        {touched && titleProblem && <p className="text-[13px] text-destructive">{titleProblem}</p>}
      </div>

      <label className="flex w-fit cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={pinned}
          onChange={(e) => setPinned(e.target.checked)}
          className="mt-0.5 size-4 accent-primary"
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">고정 공지</span>
          <span className="text-[13px] text-muted-foreground">공지 목록 맨 위에 늘 보여요.</span>
        </span>
      </label>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="notice-body">본문</Label>
          <span className={cn('text-[13px] tabular-nums text-muted-foreground', tooLong && 'text-destructive')}>
            {content.length.toLocaleString()} / {NOTICE_CONTENT_MAX_LENGTH.toLocaleString()}자
          </span>
        </div>
        <MarkdownEditor id="notice-body" value={content} onChange={setContent} />
      </div>

      {error && <p className="text-sm text-destructive">저장하지 못했어요. ({error})</p>}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={blocked}>{saving ? '저장하는 중...' : submitLabel}</Button>
        <Button asChild variant="outline">
          <a href={cancelHref} className="no-underline">취소</a>
        </Button>
        {extraActions && <div className="ml-auto">{extraActions}</div>}
      </div>
    </form>
  )
}
