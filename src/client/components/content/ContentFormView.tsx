import { ChevronLeft } from 'lucide-react'
import type { StepWithTasks } from '../../../shared/models/index.ts'
import { Skeleton } from '@/components/ui/skeleton'
import { coursesApi } from '../../api/index.ts'
import { useAsync } from '../../hooks/index.ts'
import { coursePath } from '../../utils/index.ts'
import { PageHeader } from '../layout/PageHeader.tsx'
import { Panel } from '../layout/Panel.tsx'
import { ContentEditForm } from './ContentEditForm.tsx'

// 스텝·태스크 수정 페이지의 공통 화면. 저장하거나 취소하면 코스 목차로 돌아간다.
// find는 목차에서 수정할 대상을 찾아 번호(1, 1.1 …)와 함께 돌려준다. content가 있으면 내용 칸도 나온다.
export function ContentEditView({ courseId, label, find, onSave }: {
  courseId: string
  label: string
  find: (steps: StepWithTasks[]) => { number: string; title: string; content?: string } | undefined
  onSave: (values: { title: string; content: string }) => Promise<unknown>
}) {
  const { data: steps, error, loading } = useAsync(() => coursesApi.steps(courseId), [courseId])
  const target = steps && find(steps)
  const back = coursePath(courseId)

  async function save(values: { title: string; content: string }) {
    await onSave(values)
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
