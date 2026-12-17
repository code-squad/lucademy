import { ArrowUpDown, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Course, StepWithTasks } from '../../../../shared/models/index.ts'
import { Button } from '@/common/components/ui/button'
import { coursesApi } from '../../api/index.ts'
import type { AsyncState } from '../../../common/hooks/index.ts'
import { stepNewPath } from '../../utils/index.ts'
import { BackIconButton } from '../../../common/components/common/BackLink.tsx'
import { OutlineList } from './OutlineList.tsx'
import { OutlineSkeleton } from './OutlineSkeleton.tsx'
import { CourseDocs } from '../course-docs/CourseDocs.tsx'

// 선택한 코스의 목차: 스텝 1, 2, 3 … 아래에 태스크 1.1, 1.2 …
// 번호와 세로선이 Lucademy 관리자 화면의 대표 모양이다.
// 코스 제목 바로 아래에 강의계획서·공지사항 바로가기 줄이 있다(CourseDocs).
// 추가·수정은 모두 자기 페이지로 이동해서 한다. 코스 수정은 코스 표의 각 줄에, 스텝 추가는 목차 맨 끝에,
// 스텝·태스크 수정과 태스크 추가는 목차 안에 있다(OutlineList).
// '순서 변경'을 누르면 손잡이가 나와 끌어서 옮길 수 있고, 바꾼 순서는 '저장'을 눌러야 시트에 반영된다.
// 목차는 페이지가 불러와 넘겨준다(오른쪽 태스크 내용 패널도 같은 목차를 쓴다).
// onBack: 태스크를 열어 목차가 왼쪽으로 밀려 왔을 때만 넘긴다. 코스 제목 왼쪽에 '←'가 나와 태스크를 닫는다.
export function CourseOutline({ course, outline: outlineState, selectedTaskId, onSelectTask, onBack }: {
  course: Course
  outline: AsyncState<StepWithTasks[]>
  selectedTaskId?: string
  onSelectTask: (taskId: string) => void
  onBack?: () => void
}) {
  const { data: steps, setData: setSteps, error, loading } = outlineState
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

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-1">
          {onBack && <BackIconButton onClick={onBack} label="코스 목록으로" className="-mt-0.5 -ml-2" />}
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg leading-snug font-bold">{course.title}</h2>
            <span className="text-[13px] text-muted-foreground">
              {steps ? `스텝 ${steps.length}개, 태스크 ${steps.reduce((n, s) => n + s.tasks.length, 0)}개` : '목차'}
            </span>
          </div>
        </div>
        {draft ? (
          <div className="flex shrink-0 gap-2">
            <Button onClick={saveOrder} disabled={saving}>{saving ? '저장하는 중...' : '저장'}</Button>
            <Button variant="outline" onClick={closeReorder} disabled={saving}>취소</Button>
          </div>
        ) : (
          canReorder && (
            <Button variant="outline" onClick={() => setDraft(steps)} className="shrink-0">
              <ArrowUpDown />
              순서 변경
            </Button>
          )
        )}
      </div>

      {!draft && <CourseDocs course={course} />}

      {saveError && <p className="text-sm text-destructive">순서를 저장하지 못했어요. ({saveError})</p>}

      {error && <p className="text-destructive">목차를 불러오지 못했어요. ({error})</p>}
      {loading && <OutlineSkeleton />}
      {steps?.length === 0 && <p className="text-muted-foreground">아직 스텝이 없어요. 첫 스텝을 추가해 보세요.</p>}

      {outline && outline.length > 0 && (
        <OutlineList
          courseId={course.id}
          outline={outline}
          reordering={draft !== null}
          disabled={saving}
          onReorder={setDraft}
          selectedTaskId={selectedTaskId}
          onSelectTask={onSelectTask}
        />
      )}

      {steps && !draft && (
        <Button asChild variant="ghost" className="w-fit text-muted-foreground">
          <a href={stepNewPath(course.id)} className="no-underline">
            <Plus />
            스텝 추가
          </a>
        </Button>
      )}
    </div>
  )
}
