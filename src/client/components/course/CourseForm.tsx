import { type FormEvent, useState } from 'react'
import type { Course, CourseStatus } from '../../../shared/models/index.ts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { coursesApi } from '../../api/index.ts'
import { statusLabel } from '../../constants/index.ts'

const statuses: CourseStatus[] = ['draft', 'published']

// 코스 정보(제목·설명·상태) 수정 폼. 저장에 성공하면 서버가 돌려준 코스로 onSaved를 부른다.
export function CourseEditForm({ course, onSaved, onCancel }: {
  course: Course
  onSaved: (course: Course) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(course.title)
  const [description, setDescription] = useState(course.description)
  const [status, setStatus] = useState(course.status)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleMissing = title.trim() === ''
  const changed = title.trim() !== course.title || description.trim() !== course.description || status !== course.status

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (titleMissing || !changed) return
    setSaving(true)
    setError(null)
    try {
      onSaved(await coursesApi.update(course.id, { title, description, status }))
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
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={titleMissing || undefined}
          autoFocus
        />
        {titleMissing && <p className="text-[13px] text-destructive">제목을 입력해 주세요.</p>}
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
          {saving ? '저장하는 중...' : '저장'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          취소
        </Button>
      </div>
    </form>
  )
}
