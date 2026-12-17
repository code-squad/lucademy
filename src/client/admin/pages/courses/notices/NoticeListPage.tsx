import { Plus } from 'lucide-react'
import { coursesApi, noticesApi } from '@/admin/api/index.ts'
import { BackLink, NoticeList, PageHeader, Panel } from '@/admin/components/index.ts'
import { coursePath, noticeNewPath } from '@/admin/utils/index.ts'
import { Button } from '@/common/components/ui/button'
import { Skeleton } from '@/common/components/ui/skeleton'
import { useAsync } from '@/common/hooks/index.ts'

// /courses/:courseId/notices — 코스의 공지 목록. 줄을 누르면 수정, '공지 쓰기'로 새 공지를 쓴다.
export function NoticeListPage({ courseId }: { courseId: string }) {
  const course = useAsync(() => coursesApi.get(courseId), [courseId])
  const notices = useAsync(() => noticesApi.list(courseId), [courseId])

  return (
    <>
      <BackLink href={coursePath(courseId)}>콘텐츠</BackLink>
      <PageHeader
        title="공지사항"
        description={course.data && `${course.data.title} · ${notices.data?.length ?? 0}개`}
        loading={course.loading}
        action={
          <Button asChild>
            <a href={noticeNewPath(courseId)} className="no-underline">
              <Plus />
              공지 쓰기
            </a>
          </Button>
        }
      />

      {(course.error || notices.error) && (
        <p className="text-destructive">공지를 불러오지 못했어요. ({course.error ?? notices.error})</p>
      )}
      <Panel aria-label="공지 목록">
        {notices.loading && (
          <div aria-busy="true" aria-label="불러오는 중" className="flex flex-col gap-4 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        )}
        {notices.data?.length === 0 && (
          <p className="p-5 text-muted-foreground">아직 공지가 없어요. 수강생에게 알릴 내용이 있으면 '공지 쓰기'를 눌러 보세요.</p>
        )}
        {notices.data && notices.data.length > 0 && <NoticeList courseId={courseId} notices={notices.data} />}
      </Panel>
    </>
  )
}
