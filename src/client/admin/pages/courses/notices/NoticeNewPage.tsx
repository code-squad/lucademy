import { coursesApi, noticesApi } from '@/admin/api/index.ts'
import { BackLink, NoticeForm, PageHeader, Panel } from '@/admin/components/index.ts'
import { noticesPath } from '@/admin/utils/index.ts'
import { useAsync } from '@/common/hooks/index.ts'

// /courses/:courseId/notices/new — 공지 쓰기. 저장하거나 취소하면 공지 목록으로 돌아간다.
export function NoticeNewPage({ courseId }: { courseId: string }) {
  const course = useAsync(() => coursesApi.get(courseId), [courseId])
  const back = noticesPath(courseId)

  return (
    <>
      <BackLink href={back}>공지사항</BackLink>
      <PageHeader title="공지 쓰기" description={course.data?.title} loading={course.loading} />
      {course.error && <p className="text-destructive">코스를 불러오지 못했어요. ({course.error})</p>}
      {/* 편집기에서 나란히 보기를 켜면(data-split) 넓은 화면에서 더 넓힌다 (태스크 편집과 같은 규칙) */}
      <Panel aria-label="공지 쓰기" className="max-w-4xl p-6 lg:has-data-split:max-w-7xl">
        <NoticeForm
          submitLabel="올리기"
          cancelHref={back}
          onSave={async (values) => {
            await noticesApi.create(courseId, values)
            window.location.assign(back)
          }}
        />
      </Panel>
    </>
  )
}
