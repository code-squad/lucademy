import { arrayMove } from '@dnd-kit/sortable'
import { Pencil } from 'lucide-react'
import type { StepWithTasks } from '../../../shared/models/index.ts'
import { Button } from '@/components/ui/button'
import { stepEditPath, taskEditPath } from '../../utils/index.ts'
import { SortableItem, SortableList } from '../common/SortableList.tsx'

// 번호가 붙은 스텝·태스크 목록. 평소에는 줄 끝에 연필(수정 페이지로 이동)이,
// reordering이면 손잡이가 나온다. 끌어서 옮기면 바뀐 목차 전체로 onReorder를 부른다.
export function OutlineList({ courseId, outline, reordering, disabled, onReorder }: {
  courseId: string
  outline: StepWithTasks[]
  reordering: boolean
  disabled: boolean
  onReorder: (outline: StepWithTasks[]) => void
}) {
  const moveTask = (stepId: string, from: number, to: number) =>
    onReorder(outline.map((s) => (s.id === stepId ? { ...s, tasks: arrayMove(s.tasks, from, to) } : s)))

  return (
    <SortableList ids={outline.map((s) => s.id)} onMove={(from, to) => onReorder(arrayMove(outline, from, to))}>
      <ol className="flex flex-col gap-4.5">
        {outline.map((step, i) => (
          <SortableItem key={step.id} id={step.id} name={step.title} disabled={disabled} className="flex flex-col gap-1.5">
            {(stepHandle) => (
              <>
                <div className="flex items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-[13px] font-bold text-accent-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <span className="flex-1 font-semibold">{step.title}</span>
                  <span className="text-xs text-muted-foreground">태스크 {step.tasks.length}개</span>
                  {reordering ? stepHandle : (
                    <EditLink href={stepEditPath(courseId, step.id)} label={`${step.title} 스텝 수정`} />
                  )}
                </div>
                {step.tasks.length > 0 && (
                  <SortableList ids={step.tasks.map((t) => t.id)} onMove={(from, to) => moveTask(step.id, from, to)}>
                    <ol className="ml-3.25 flex flex-col border-l-2 border-accent pl-6.75">
                      {step.tasks.map((task, j) => (
                        <SortableItem key={task.id} id={task.id} name={task.title} disabled={disabled} className="flex items-center gap-3 py-0.5">
                          {(taskHandle) => (
                            <>
                              <span className="w-8 shrink-0 text-[13px] text-muted-foreground tabular-nums">
                                {i + 1}.{j + 1}
                              </span>
                              <span className="flex-1">{task.title}</span>
                              {reordering ? taskHandle : (
                                <EditLink href={taskEditPath(courseId, task.id)} label={`${task.title} 태스크 수정`} />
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
