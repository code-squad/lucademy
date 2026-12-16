import { arrayMove } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import type { StepWithTasks } from '../../../../shared/models/index.ts'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'
import { stepEditPath, taskEditPath, taskNewPath } from '../../utils/index.ts'
import { EditLink } from '../../../common/components/common/EditLink.tsx'
import { SortableItem, SortableList } from '../../../common/components/common/SortableList.tsx'

// 번호가 붙은 스텝·태스크 목록.
// 평소: 태스크 제목을 누르면 onSelectTask로 그 태스크를 고른다(오른쪽에 내용이 열린다).
//       스텝·태스크 줄에 마우스를 올리면 끝에 연필이 나와 수정 페이지로 이동하고(고른 태스크는 항상 보임),
//       각 스텝 끝의 '태스크 추가'로 태스크 추가 페이지로 이동한다.
// reordering: 연필·링크·추가 버튼 대신 손잡이가 나온다. 끌어서 옮기면 바뀐 목차 전체로 onReorder를 부른다.
export function OutlineList({ courseId, outline, reordering, disabled, onReorder, selectedTaskId, onSelectTask }: {
  courseId: string
  outline: StepWithTasks[]
  reordering: boolean
  disabled: boolean
  onReorder: (outline: StepWithTasks[]) => void
  selectedTaskId?: string
  onSelectTask: (taskId: string) => void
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
                <div className="group flex items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-[13px] font-bold text-accent-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <span className="flex-1 font-semibold">{step.title}</span>
                  <span className="text-xs text-muted-foreground">태스크 {step.tasks.length}개</span>
                  {reordering ? stepHandle : (
                    <EditLink href={stepEditPath(courseId, step.id)} label={`${step.title} 스텝 수정`} />
                  )}
                </div>
                {(step.tasks.length > 0 || !reordering) && (
                  <SortableList ids={step.tasks.map((t) => t.id)} onMove={(from, to) => moveTask(step.id, from, to)}>
                    <ol className="ml-3.25 flex flex-col border-l-2 border-accent pl-6.75">
                      {step.tasks.map((task, j) => {
                        const selected = !reordering && task.id === selectedTaskId
                        return (
                          <SortableItem
                            key={task.id}
                            id={task.id}
                            name={task.title}
                            disabled={disabled}
                            // 고른 태스크는 코스 표의 선택한 줄과 같은 색으로 칠한다
                            className={cn(
                              'group -ml-3 flex min-h-8 items-center gap-3 rounded-md py-0.5 pl-3',
                              selected && 'bg-accent text-accent-foreground',
                            )}
                          >
                            {(taskHandle) => (
                              <>
                                <span className={cn('w-8 shrink-0 text-[13px] tabular-nums', !selected && 'text-muted-foreground')}>
                                  {i + 1}.{j + 1}
                                </span>
                                {reordering ? (
                                  <>
                                    <span className="flex-1">{task.title}</span>
                                    {taskHandle}
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      data-task-id={task.id}
                                      aria-pressed={selected}
                                      onClick={() => onSelectTask(task.id)}
                                      className={cn('flex-1 cursor-pointer self-stretch text-left', selected && 'font-semibold')}
                                    >
                                      {task.title}
                                    </button>
                                    <EditLink
                                      href={taskEditPath(courseId, task.id)}
                                      label={`${task.title} 태스크 수정`}
                                      alwaysVisible={selected}
                                    />
                                  </>
                                )}
                              </>
                            )}
                          </SortableItem>
                        )
                      })}
                      {!reordering && (
                        <li className="flex min-h-8 items-center py-0.5">
                          <Button asChild variant="ghost" size="sm" className="-ml-2.5 text-muted-foreground">
                            <a href={taskNewPath(courseId, step.id)} className="no-underline">
                              <Plus />
                              태스크 추가
                            </a>
                          </Button>
                        </li>
                      )}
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
