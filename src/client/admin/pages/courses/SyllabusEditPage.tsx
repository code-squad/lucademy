import { type FormEvent, useState } from 'react'
import { SYLLABUS_MAX_LENGTH } from '../../../../shared/models/index.ts'
import { coursesApi } from '@/admin/api/index.ts'
import { BackLink, PageHeader, Panel } from '@/admin/components/index.ts'
import { coursePath } from '@/admin/utils/index.ts'
import { MarkdownEditor } from '@/common/components/markdown/MarkdownEditor.tsx'
import { Button } from '@/common/components/ui/button'
import { Label } from '@/common/components/ui/label'
import { Skeleton } from '@/common/components/ui/skeleton'
import { useAsync } from '@/common/hooks/index.ts'
import { cn } from '@/common/lib/utils'

// /courses/:courseId/syllabus — 코스의 강의계획서(마크다운) 작성·수정. 저장하거나 취소하면 그 코스의 콘텐츠 화면으로 돌아간다.
// 내용을 모두 지우고 저장하면 강의계획서가 없어진다(수강생 화면에서 강의계획서 탭이 사라진다).
export function SyllabusEditPage({ courseId }: { courseId: string }) {
  const { data: course, error, loading } = useAsync(() => coursesApi.get(courseId), [courseId])
  const back = coursePath(courseId)

  return (
    <>
      <BackLink href={back}>콘텐츠</BackLink>
      <PageHeader title="강의계획서" description={course?.title} loading={loading} />

      {error && <p className="text-destructive">코스를 불러오지 못했어요. ({error})</p>}
      {loading && (
        <Panel aria-busy="true" aria-label="불러오는 중" className="max-w-4xl p-6">
          <Skeleton className="h-64 w-full" />
        </Panel>
      )}
      {course && (
        // 편집기에서 나란히 보기를 켜면(data-split) 넓은 화면에서 더 넓힌다 (태스크 편집과 같은 규칙)
        <Panel aria-label="강의계획서 수정" className="max-w-4xl p-6 lg:has-data-split:max-w-7xl">
          <SyllabusForm
            initial={course.syllabus}
            cancelHref={back}
            onSave={async (syllabus) => {
              await coursesApi.update(courseId, { syllabus })
              window.location.assign(back)
            }}
          />
        </Panel>
      )}
    </>
  )
}

function SyllabusForm({ initial, cancelHref, onSave }: {
  initial: string
  cancelHref: string
  onSave: (syllabus: string) => Promise<void>
}) {
  const [value, setValue] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tooLong = value.length > SYLLABUS_MAX_LENGTH
  const changed = value.trimEnd() !== initial

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (saving || tooLong || !changed) return
    setSaving(true)
    setError(null)
    try {
      await onSave(value)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="syllabus-body">내용</Label>
          <span className={cn('text-[13px] tabular-nums text-muted-foreground', tooLong && 'text-destructive')}>
            {value.length.toLocaleString()} / {SYLLABUS_MAX_LENGTH.toLocaleString()}자
          </span>
        </div>
        <MarkdownEditor id="syllabus-body" value={value} onChange={setValue} />
        <p className="text-[13px] text-muted-foreground">
          수강생은 코스 화면의 '강의계획서' 탭에서 봐요. 모두 지우고 저장하면 탭이 사라져요.
        </p>
      </div>

      {error && <p className="text-sm text-destructive">저장하지 못했어요. ({error})</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving || tooLong || !changed}>
          {saving ? '저장하는 중...' : '저장'}
        </Button>
        <Button asChild variant="outline">
          <a href={cancelHref} className="no-underline">취소</a>
        </Button>
      </div>
    </form>
  )
}
