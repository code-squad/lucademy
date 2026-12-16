import { ArrowUpDown, Pencil } from 'lucide-react'
import { useState } from 'react'
import type { Course, StepWithTasks } from '../../../shared/models/index.ts'
import { Button } from '@/components/ui/button'
import { coursesApi } from '../../api/index.ts'
import { useAsync } from '../../hooks/index.ts'
import { CourseEditForm } from '../course/CourseEditForm.tsx'
import { OutlineList } from './OutlineList.tsx'
import { OutlineSkeleton } from './OutlineSkeleton.tsx'

// 선택한 코스의 목차: 스텝 1, 2, 3 … 아래에 태스크 1.1, 1.2 …
// 번호와 세로선이 Lucademy 관리자 화면의 대표 모양이다.
// '코스 수정'을 누르면 같은 자리에 수정 폼이 나오고, 저장하거나 취소하면 목차로 돌아온다.
// '순서 변경'을 누르면 연필 대신 손잡이가 나와 끌어서 옮길 수 있고, 바꾼 순서는 '저장'을 눌러야 시트에 반영된다.
export function CourseOutline({ course, onSaved }: {
  course: Course
  onSaved: (course: Course) => void
}) {
  const { data: steps, setData: setSteps, error, loading } = useAsync(() => coursesApi.steps(course.id), [course.id])
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<StepWithTasks[] | null>(null) // 순서를 바꾸는 중인 목차
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const outline = draft ?? steps
  const canReorder = steps !== null && (steps.length > 1 || steps.some((s) => s.tasks.length > 1))

  function closeReorder() {
    setDraft(null)
    setSaveError(null)
  }

  async function saveOrder() {
    if (!draft) return
    setSaving(true)
    setSaveError(null)
    try {
      setSteps(await coursesApi.reorder(course.id, {
        steps: draft.map((s) => ({ id: s.id, taskIds: s.tasks.map((t) => t.id) })),
      }))
      closeReorder()
    } catch (err) {
      setSaveError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-5 p-6">
        <h2 className="text-lg leading-snug font-bold">코스 수정</h2>
        <CourseEditForm
          course={course}
          onSaved={(saved) => { onSaved(saved); setEditing(false) }}
          onCancel={() => setEditing(false)}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg leading-snug font-bold">{course.title}</h2>
          <span className="text-[13px] text-muted-foreground">
            {steps ? `스텝 ${steps.length}개, 태스크 ${steps.reduce((n, s) => n + s.tasks.length, 0)}개` : '목차'}
          </span>
        </div>
        {draft ? (
          <div className="flex shrink-0 gap-2">
            <Button onClick={saveOrder} disabled={saving}>{saving ? '저장하는 중...' : '저장'}</Button>
            <Button variant="outline" onClick={closeReorder} disabled={saving}>취소</Button>
          </div>
        ) : (
          <div className="flex shrink-0 gap-2">
            {canReorder && (
              <Button variant="outline" onClick={() => setDraft(steps)}>
                <ArrowUpDown />
                순서 변경
              </Button>
            )}
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil />
              코스 수정
            </Button>
          </div>
        )}
      </div>

      {saveError && <p className="text-sm text-destructive">순서를 저장하지 못했어요. ({saveError})</p>}

      {error && <p className="text-destructive">목차를 불러오지 못했어요. ({error})</p>}
      {loading && <OutlineSkeleton />}
      {steps?.length === 0 && (
        <p className="text-muted-foreground">아직 스텝이 없어요. 시트의 steps 탭에 이 코스의 스텝을 추가해 보세요.</p>
      )}

      {outline && outline.length > 0 && (
        <OutlineList
          courseId={course.id}
          outline={outline}
          reordering={draft !== null}
          disabled={saving}
          onReorder={setDraft}
        />
      )}
    </div>
  )
}
