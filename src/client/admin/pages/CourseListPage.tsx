import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { StepWithTasks } from '../../../shared/models/index.ts'
import { coursesApi } from '../api/index.ts'
import {
  CourseOutline, CourseOutlineSkeleton, CourseTable, CourseTableSkeleton, PageHeader, Panel, TaskView, TaskViewSkeleton,
} from '../components/index.ts'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'
import { useAsync } from '../../common/hooks/index.ts'
import { courseNewPath } from '../utils/index.ts'

// 선택한 코스와 태스크는 주소의 ?course= &task= 에 남긴다. 새로고침하거나 주소를 공유해도 같은 화면이 열린다.
const readParam = (name: string) => new URLSearchParams(window.location.search).get(name) ?? undefined

function writeParams(course: string | undefined, task: string | undefined) {
  const params = new URLSearchParams()
  if (course) params.set('course', course)
  if (task) params.set('task', task)
  window.history.replaceState(null, '', `?${params}`)
}

/** 목차에서 태스크를 찾는다 */
function findTask(steps: StepWithTasks[] | null, taskId: string | undefined) {
  if (!steps || !taskId) return undefined
  for (const step of steps) {
    const j = step.tasks.findIndex((t) => t.id === taskId)
    if (j !== -1) return { task: step.tasks[j] }
  }
}

// 넓은 화면(xl)의 세 칸: [코스 표] [목차] [태스크 내용]. 한 번에 두 칸만 보인다.
// 태스크를 고르면 줄 전체가 한 칸만큼 왼쪽으로 밀려 목차가 왼쪽, 내용이 오른쪽에 온다. 닫으면 되돌아온다.
// 좁은 화면에서는 칸을 위아래로 쌓고, 태스크를 고르면 내용 칸만 보인다.
// 넓은 화면(xl)에서 칸 너비: 보이는 두 칸 = 넓은 칸 65% + 목차 칸 35% (+ 사이 1.5rem).
// 코스 목록과 태스크 내용은 넓은 칸, 목차는 좁은 칸. 태스크를 열면 넓은 칸 하나 + 사이만큼 왼쪽으로 민다.
const column = 'xl:w-[calc((100%_-_1.5rem)*0.65)] xl:shrink-0'
const outlineColumn = 'xl:w-[calc((100%_-_1.5rem)*0.35)] xl:shrink-0'
const collapsed = 'xl:invisible xl:h-0 xl:border-0' // 화면 밖에 있는 칸

export function CourseListPage() {
  const { data: courses, error, loading } = useAsync(coursesApi.list, [])
  const [selectedId, setSelectedId] = useState(() => readParam('course'))
  const [taskId, setTaskId] = useState(() => readParam('task'))

  // 아무 코스도 고르지 않았거나 없는 코스면 첫 번째 코스를 보여준다.
  const selected = courses?.find((c) => c.id === selectedId) ?? courses?.[0]
  // 코스를 아직 모르면 목차는 '불러오는 중'으로 둔다(빈 목차로 끝내면 태스크를 못 찾았다고 잘못 판단한다)
  const outline = useAsync(
    () => (selected ? coursesApi.steps(selected.id) : new Promise<StepWithTasks[]>(() => {})),
    [selected?.id],
  )

  const found = findTask(outline.data, taskId)
  // 주소에 task가 있으면 코스·목차를 불러오는 동안에도 처음부터 연 채로 둔다(코스 목록이 잠깐 보였다가 밀리지 않게).
  // 다 불러왔는데 코스나 태스크가 없으면 그때 닫는다.
  const open = taskId !== undefined && (loading || (selected !== undefined && (outline.loading || found !== undefined)))

  // settled: 마지막으로 밀기가 끝난 상태. open과 다르면 지금 밀리는 중이다.
  // 밀기가 끝나면 화면 밖 칸의 높이를 접어서, 숨은 칸 때문에 페이지 아래가 길어지지 않게 한다.
  const [settled, setSettled] = useState(open)
  const moving = settled !== open
  useEffect(() => {
    // 밀기 애니메이션이 없는 경우(좁은 화면, 움직임 줄이기 설정)는 바로 끝난 것으로 본다
    const animates = window.matchMedia('(min-width: 80rem) and (prefers-reduced-motion: no-preference)').matches
    if (!animates) setSettled(open)
  }, [open])

  // 닫히며 밀려 나가는 동안에는 방금 보던 내용을 그대로 보여준다(빈 칸이 밀려 나가지 않도록).
  const lastFound = useRef(found)
  if (found) lastFound.current = found
  const shown = found ?? (moving ? lastFound.current : undefined)

  const selectCourse = (id: string) => {
    setSelectedId(id)
    setTaskId(undefined)
    writeParams(id, undefined)
  }

  const selectTask = (id: string) => {
    setTaskId(id)
    writeParams(selected?.id, id)
  }

  const closeTask = () => {
    const closing = taskId
    setTaskId(undefined)
    writeParams(selected?.id, undefined)
    // 닫으면 포커스를 목차의 그 태스크로 돌려준다
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-task-id="${closing}"]`)?.focus())
  }

  // 열리면 포커스를 내용 제목으로, Esc를 누르면 닫는다
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!found) return
    headingRef.current?.focus({ preventScroll: window.matchMedia('(min-width: 80rem)').matches })
  }, [found?.task.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeTask() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const description = `전체 코스 ${courses?.length ?? 0}개`

  return (
    <>
      <PageHeader
        title="콘텐츠"
        description={description}
        loading={loading}
        action={
          <Button asChild>
            <a href={courseNewPath()} className="no-underline">
              <Plus />
              코스 만들기
            </a>
          </Button>
        }
      />

      {/* 밀려 나간 칸은 잘라서 숨긴다. clip이라 세로 스크롤은 그대로 페이지가 맡는다. */}
      <div className="overflow-x-clip">
        <div
          onTransitionEnd={(e) => { if (e.target === e.currentTarget) setSettled(open) }}
          className={cn(
            'flex flex-col gap-6 xl:flex-row xl:items-start xl:transition-transform xl:duration-300 xl:ease-out motion-reduce:transition-none',
            open && 'xl:-translate-x-[calc((100%_-_1.5rem)*0.65_+_1.5rem)]',
          )}
        >
          <Panel aria-label="코스 목록" inert={open} className={cn(column, open && 'max-xl:hidden', open && !moving && collapsed)}>
            {error && <p className="p-5 text-destructive">코스를 불러오지 못했어요. ({error})</p>}
            {loading && <CourseTableSkeleton />}
            {courses?.length === 0 && (
              <p className="p-5 text-muted-foreground">아직 코스가 없어요. 코스 만들기로 첫 코스를 추가해 보세요.</p>
            )}
            {courses && courses.length > 0 && (
              <CourseTable courses={courses} selectedId={selected?.id} onSelect={selectCourse} />
            )}
          </Panel>

          <Panel aria-label="선택한 코스" className={cn(outlineColumn, open && 'max-xl:hidden')}>
            {loading && <CourseOutlineSkeleton />}
            {selected && (
              <CourseOutline
                key={selected.id}
                course={selected}
                outline={outline}
                selectedTaskId={open ? taskId : undefined}
                onSelectTask={selectTask}
                onBack={open ? closeTask : undefined}
              />
            )}
            {courses && !selected && (
              <p className="p-6 text-muted-foreground">코스를 만들면 여기에 스텝과 태스크 목차가 보여요.</p>
            )}
          </Panel>

          <Panel aria-label="태스크 내용" inert={!open} className={cn(column, !open && 'max-xl:hidden', !open && !moving && collapsed)}>
            {open && !found && <TaskViewSkeleton />}
            {selected && shown && (
              <TaskView
                courseId={selected.id}
                task={shown.task}
                onClose={closeTask}
                headingRef={headingRef}
              />
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
