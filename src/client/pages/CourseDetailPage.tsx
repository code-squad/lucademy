import { ChevronLeft } from 'lucide-react'
import { coursesApi } from '../api/index.ts'
import { PageHeader, Panel, StatusBadge } from '../components/index.ts'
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
      {loading && <p className="text-muted-foreground">불러오는 중...</p>}

      {course && (
        <>
          <PageHeader
            title={<>{course.title} <StatusBadge status={course.status} /></>}
            description={course.description}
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
