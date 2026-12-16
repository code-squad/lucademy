import { ChevronLeft } from 'lucide-react'
import { Fragment } from 'react'
import { coursesApi } from '../api/index.ts'
import { PageHeader, Panel, SkeletonText, StatusBadge } from '../components/index.ts'
import { useAsync } from '../hooks/index.ts'
import { formatDate } from '../utils/index.ts'

export function CourseDetailPage({ id }: { id: string }) {
  const { data: course, error, loading } = useAsync(() => coursesApi.get(id), [id])

  return (
    <>
      <a href="/" className="flex w-fit items-center gap-1 text-sm text-muted-foreground no-underline hover:text-foreground">
        <ChevronLeft className="size-4" />
        콘텐츠
      </a>

      {error && <p className="text-destructive">{error}</p>}
      {loading && <CourseDetailSkeleton />}

      {course && (
        <>
          <PageHeader
            title={<>{course.title} <StatusBadge status={course.status} /></>}
            description={course.description || '설명이 없어요.'}
          />
          <Panel aria-label="코스 정보" className="max-w-2xl p-6">
            <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-sm">
              <dt className="text-muted-foreground">코스 ID</dt>
              <dd><code className="rounded-sm bg-muted px-1.5 py-0.5 text-[13px]">{course.id}</code></dd>
              <dt className="text-muted-foreground">순서</dt>
              <dd>{course.order}</dd>
              <dt className="text-muted-foreground">만든 날</dt>
              <dd>{formatDate(course.createdAt)}</dd>
            </dl>
          </Panel>
        </>
      )}
    </>
  )
}

// 불러오는 동안: 제목과 정보 상자 자리를 같은 크기로 잡아 둔다
function CourseDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="코스 불러오는 중" className="flex flex-col gap-7">
      <PageHeader title={<SkeletonText className="w-64" />} loading />
      <Panel className="max-w-2xl p-6">
        <div className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-sm">
          {['w-72', 'w-8', 'w-24'].map((w) => (
            <Fragment key={w}>
              <SkeletonText className="w-14" />
              <SkeletonText className={w} />
            </Fragment>
          ))}
        </div>
      </Panel>
    </div>
  )
}
