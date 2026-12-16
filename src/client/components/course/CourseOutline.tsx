import { arrayMove } from '@dnd-kit/sortable'
import { ArrowUpDown, Pencil } from 'lucide-react'
import { useState } from 'react'
import type { Course, StepWithTasks } from '../../../shared/models/index.ts'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SkeletonText } from '../common/SkeletonText.tsx'
import { SortableItem, SortableList } from '../common/SortableList.tsx'
import { coursesApi } from '../../api/index.ts'
import { useAsync } from '../../hooks/index.ts'
import { stepEditPath, taskEditPath } from '../../utils/index.ts'
import { CourseEditForm } from './CourseEditForm.tsx'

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

  const moveStep = (from: number, to: number) =>
    setDraft((prev) => prev && arrayMove(prev, from, to))

  const moveTask = (stepId: string, from: number, to: number) =>
    setDraft((prev) => prev && prev.map((s) => (s.id === stepId ? { ...s, tasks: arrayMove(s.tasks, from, to) } : s)))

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
        <SortableList ids={outline.map((s) => s.id)} onMove={moveStep}>
          <ol className="flex flex-col gap-4.5">
            {outline.map((step, i) => (
              <SortableItem key={step.id} id={step.id} name={step.title} disabled={saving} className="flex flex-col gap-1.5">
                {(stepHandle) => (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-[13px] font-bold text-accent-foreground tabular-nums">
                        {i + 1}
                      </span>
                      <span className="flex-1 font-semibold">{step.title}</span>
                      <span className="text-xs text-muted-foreground">태스크 {step.tasks.length}개</span>
                      {draft ? stepHandle : (
                        <EditLink href={stepEditPath(course.id, step.id)} label={`${step.title} 스텝 수정`} />
                      )}
                    </div>
                    {step.tasks.length > 0 && (
                      <SortableList ids={step.tasks.map((t) => t.id)} onMove={(from, to) => moveTask(step.id, from, to)}>
                        <ol className="ml-3.25 flex flex-col border-l-2 border-accent pl-6.75">
                          {step.tasks.map((task, j) => (
                            <SortableItem key={task.id} id={task.id} name={task.title} disabled={saving} className="flex items-center gap-3 py-0.5">
                              {(taskHandle) => (
                                <>
                                  <span className="w-8 shrink-0 text-[13px] text-muted-foreground tabular-nums">
                                    {i + 1}.{j + 1}
                                  </span>
                                  <span className="flex-1">{task.title}</span>
                                  {draft ? taskHandle : (
                                    <EditLink href={taskEditPath(course.id, task.id)} label={`${task.title} 태스크 수정`} />
                                  )}
                                </>
                              )}
                            </SortableItem>
                          ))}
                        </ol>
                      </SortableList>
                    )}
                  </>
                )}
              </SortableItem>
            ))}
          </ol>
        </SortableList>
      )}
    </div>
  )
}

// 스텝·태스크 오른쪽 끝의 연필 버튼: 수정 페이지로 이동한다
function EditLink({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="ghost" size="icon-sm" className="text-muted-foreground">
      <a href={href} aria-label={label} title={label}>
        <Pencil />
      </a>
    </Button>
  )
}

// 코스 목록도 아직 없을 때: 제목 자리까지 스켈레톤
export function CourseOutlineSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-0.5">
        <div className="text-lg leading-snug"><SkeletonText className="w-1/2" /></div>
        <div className="text-[13px]"><SkeletonText className="w-1/4" /></div>
      </div>
      <OutlineSkeleton />
    </div>
  )
}

function OutlineSkeleton() {
  return (
    <div aria-label="목차 불러오는 중" className="flex flex-col gap-4.5">
      {[0, 1, 2].map((k) => (
        <div key={k} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-7 shrink-0 rounded-lg" />
            <Skeleton className="h-4 w-2/5" />
          </div>
          <div className="ml-3.25 flex flex-col gap-3 border-l-2 border-muted py-1.5 pl-6.75">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3.5 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  )
}
