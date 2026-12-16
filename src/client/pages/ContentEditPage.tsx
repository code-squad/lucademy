import { ChevronLeft } from 'lucide-react'
import type { StepWithTasks } from '../../shared/models/index.ts'
import { Skeleton } from '@/components/ui/skeleton'
import { coursesApi, stepsApi, tasksApi } from '../api/index.ts'
import { ContentEditForm, PageHeader, Panel } from '../components/index.ts'
import { useAsync } from '../hooks/index.ts'
import { coursePath } from '../utils/index.ts'

type ContentType = 'step' | 'task'

const typeLabel: Record<ContentType, string> = { step: '스텝', task: '태스크' }

// 스텝 또는 태스크 하나를 수정하는 화면. 저장하거나 취소하면 코스 목차로 돌아간다.
export function ContentEditPage({ courseId, type, id }: { courseId: string; type: ContentType; id: string }) {
  const { data: steps, error, loading } = useAsync(() => coursesApi.steps(courseId), [courseId])
  const target = steps && findContent(steps, type, id)
  const back = coursePath(courseId)
  const label = typeLabel[type]

  async function save({ title, content }: { title: string; content: string }) {
    if (type === 'step') await stepsApi.update(id, { title })
    else await tasksApi.update(id, { title, content })
    window.location.assign(back)
  }

  return (
    <>
      <a href={back} className="flex w-fit items-center gap-1 text-sm text-muted-foreground no-underline hover:text-foreground">
        <ChevronLeft className="size-4" />
        목차
      </a>

      <PageHeader
        title={`${label} 수정`}
        description={target && `${target.number} ${target.title}`}
        loading={loading}
      />

      {error && <p className="text-destructive">{label} 정보를 불러오지 못했어요. ({error})</p>}
      {steps && !target && <p className="text-destructive">{label} 정보를 찾을 수 없어요. 목차에서 다시 골라 주세요.</p>}
      {loading && (
        <Panel aria-busy="true" aria-label="불러오는 중" className="max-w-2xl p-6">
          <Skeleton className="h-8 w-full" />
        </Panel>
      )}
      {target && (
        <Panel aria-label={`${label} 수정`} className="max-w-2xl p-6">
          <ContentEditForm title={target.title} content={target.content} onSave={save} cancelHref={back} />
        </Panel>
      )}
    </>
  )
}

// 목차에서 대상을 찾아 목차 번호(1, 1.1 …)와 함께 돌려준다. 스텝에는 content가 없다.
function findContent(steps: StepWithTasks[], type: ContentType, id: string):
  { number: string; title: string; content?: string } | undefined {
  for (const [i, step] of steps.entries()) {
    if (type === 'step') {
      if (step.id === id) return { number: `${i + 1}`, title: step.title }
      continue
    }
    const j = step.tasks.findIndex((t) => t.id === id)
    if (j !== -1) return { number: `${i + 1}.${j + 1}`, title: step.tasks[j].title, content: step.tasks[j].content }
  }
}
