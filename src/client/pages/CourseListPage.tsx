import { coursesApi } from '../api/index.ts'
import { CourseTable, PageHeader, Panel } from '../components/index.ts'
import { useAsync } from '../hooks/index.ts'

export function CourseListPage() {
  const { data: courses, error, loading } = useAsync(coursesApi.list, [])

  const description = courses
    ? `코스 ${courses.length}개가 있어요.`
    : '코스, 스텝, 태스크를 한곳에서 관리해요.'

  return (
    <>
      <PageHeader title="콘텐츠" description={description} />

      <Panel aria-label="코스 목록">
        {error && <p className="p-5 text-destructive">코스를 불러오지 못했어요. ({error})</p>}
        {loading && <p className="p-5 text-muted-foreground">불러오는 중...</p>}
        {courses?.length === 0 && (
          <p className="p-5 text-muted-foreground">아직 코스가 없어요. 시트의 courses 탭에 첫 코스를 추가해 보세요.</p>
        )}
        {courses && courses.length > 0 && <CourseTable courses={courses} />}
      </Panel>
    </>
  )
}
