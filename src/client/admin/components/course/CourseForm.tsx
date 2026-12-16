import { type FormEvent, useState } from 'react'
import type { CourseStatus } from '../../../../shared/models/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { Textarea } from '@/common/components/ui/textarea'
import { cn } from '@/common/lib/utils'
import { statusLabel } from '../../constants/index.ts'

const statuses: CourseStatus[] = ['draft', 'published']

export interface CourseValues {
  title: string
  description: string
  status: CourseStatus
}

const empty: CourseValues = { title: '', description: '', status: 'draft' }

// 코스 만들기·수정 폼(제목·설명·상태). initial이 없으면 빈 칸의 초안으로 시작한다.
// onSave가 저장과 저장 뒤 이동을 맡고, 실패하면 오류를 던진다.
export function CourseForm({ initial = empty, submitLabel = '저장', onSave, cancelHref }: {
  initial?: CourseValues
  submitLabel?: string
  onSave: (values: CourseValues) => Promise<void>
  cancelHref: string
}) {
  const [title, setTitle] = useState(initial.title)
  const [description, setDescription] = useState(initial.description)
  const [status, setStatus] = useState(initial.status)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleMissing = title.trim() === ''
  const changed =
    title.trim() !== initial.title || description.trim() !== initial.description || status !== initial.status

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (saving || titleMissing || !changed) return
    setSaving(true)
    setError(null)
    try {
      await onSave({ title: title.trim(), description: description.trim(), status })
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="course-title">제목</Label>
        <Input
          id="course-title"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setTouched(true) }}
          aria-invalid={(touched && titleMissing) || undefined}
          autoFocus
        />
        {touched && titleMissing && <p className="text-[13px] text-destructive">제목을 입력해 주세요.</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="course-description">설명</Label>
        <Textarea
          id="course-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="코스 목록에 한 줄로 보여요."
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm leading-none font-medium">상태</legend>
        <div className="flex w-fit rounded-lg border p-0.5">
          {statuses.map((s) => (
            <label
              key={s}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1 text-sm text-muted-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                status === s && 'bg-accent font-medium text-accent-foreground',
              )}
            >
              <input
                type="radio"
                name="course-status"
                value={s}
                checked={status === s}
                onChange={() => setStatus(s)}
                className="sr-only"
              />
              {statusLabel[s]}
            </label>
          ))}
        </div>
      </fieldset>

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
