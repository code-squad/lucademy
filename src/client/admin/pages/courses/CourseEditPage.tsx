import { coursesApi } from '@/admin/api/index.ts'
import { BackLink, CourseForm, PageHeader, Panel } from '@/admin/components/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { useAsync } from '@/common/hooks/index.ts'
import { coursePath } from '@/admin/utils/index.ts'

// /courses/:courseId/edit — 저장하거나 취소하면 콘텐츠 화면으로 돌아가 그 코스를 선택해 둔다
export function CourseEditPage({ id }: { id: string }) {
  const { data: course, error, loading } = useAsync(() => coursesApi.get(id), [id])
  const back = coursePath(id)

  return (
    <>
      <BackLink href={back}>콘텐츠</BackLink>
      <PageHeader title="코스 수정" description={course?.title} loading={loading} />

      {error && <p className="text-destructive">코스를 불러오지 못했어요. ({error})</p>}
      {loading && (
        <Panel aria-busy="true" aria-label="불러오는 중" className="max-w-2xl p-6">
          <Skeleton className="h-8 w-full" />
        </Panel>
      )}
      {course && (
        <Panel aria-label="코스 수정" className="max-w-2xl p-6">
          <CourseForm
            initial={course}
            cancelHref={back}
            onSave={async (values) => {
              await coursesApi.update(id, values)
              window.location.assign(back)
            }}
          />
        </Panel>
      )}
    </>
  )
}
