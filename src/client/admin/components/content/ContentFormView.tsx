import type { StepWithTasks } from '../../../../shared/models/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { cn } from '@/common/lib/utils'
import { coursesApi } from '../../api/index.ts'
import { useAsync } from '../../../common/hooks/index.ts'
import { coursePath } from '../../utils/index.ts'
import { BackLink } from '../../../common/components/common/BackLink.tsx'
import { PageHeader } from '../../../common/components/layout/PageHeader.tsx'
import { Panel } from '../../../common/components/layout/Panel.tsx'
import { ContentForm } from './ContentForm.tsx'

export interface ContentTarget {
  /** 제목 아래 한 줄: 어디에 추가되는지, 무엇을 고치는지 */
  description: string
  title: string
  /** 태스크면 내용 칸도 나온다 */
  content?: string
}

// 스텝·태스크 추가·수정 페이지의 공통 화면. 취소하면 backHref(기본: 코스 목차)로 돌아간다.
// 저장하면 savedHref(저장 결과)가 있으면 그 주소로, 없으면 backHref로 간다. 예: 태스크는 저장한 그 태스크를 연 화면으로.
// find는 코스 목차를 받아 폼의 처음 값과 설명을 돌려준다. 대상이 없으면 undefined.
export function ContentFormView<T>({
  courseId, heading, label, submitLabel, find, onSave, backHref, backLabel = '목차', savedHref,
}: {
  courseId: string
  heading: string
  label: string
  submitLabel?: string
  find: (steps: StepWithTasks[]) => ContentTarget | undefined
  onSave: (values: { title: string; content: string }) => Promise<T>
  backHref?: string
  backLabel?: string
  savedHref?: (saved: T) => string
}) {
  const { data: steps, error, loading } = useAsync(() => coursesApi.steps(courseId), [courseId])
  const target = steps && find(steps)
  const back = backHref ?? coursePath(courseId)

  async function save(values: { title: string; content: string }) {
    const saved = await onSave(values)
    window.location.assign(savedHref ? savedHref(saved) : back)
  }

  return (
    <>
      <BackLink href={back}>{backLabel}</BackLink>

      <PageHeader title={heading} description={target?.description} loading={loading} />

      {error && <p className="text-destructive">{label} 정보를 불러오지 못했어요. ({error})</p>}
      {steps && !target && <p className="text-destructive">{label} 정보를 찾을 수 없어요. 목차에서 다시 골라 주세요.</p>}
      {loading && (
        <Panel aria-busy="true" aria-label="불러오는 중" className="max-w-2xl p-6">
          <Skeleton className="h-8 w-full" />
        </Panel>
      )}
      {target && (
        // 태스크(내용 칸이 있는 폼)는 마크다운을 쓰기 편하게 더 넓게 둔다.
        // 편집기에서 나란히 보기를 켜면(data-split) 반으로 나뉘므로 넓은 화면에서 더 넓힌다.
        <Panel
          aria-label={heading}
          className={cn('p-6', target.content === undefined ? 'max-w-2xl' : 'max-w-4xl lg:has-data-split:max-w-7xl')}
        >
          <ContentForm
            title={target.title}
            content={target.content}
            submitLabel={submitLabel}
            onSave={save}
            cancelHref={back}
          />
        </Panel>
      )}
    </>
  )
}
