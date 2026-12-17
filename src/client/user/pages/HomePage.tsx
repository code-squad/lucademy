import { catalogApi } from '../api/index.ts'
import { CourseCard, CourseCardSkeleton, PageHeader } from '../components/index.ts'
import { useAsync } from '../../common/hooks/index.ts'
import { learnCoursePath } from '../utils/index.ts'

// / — 첫 화면. 공개한 코스를 모두 보여준다.
// 코스를 누르면 그 코스 화면으로 간다. 코스 화면(목차·강의계획서·공지)은 로그인 없이 보고, 태스크를 열 때만 로그인한다.
export function HomePage() {
  const { data: courses, error, loading } = useAsync(catalogApi.list, [])

  return (
    <>
      <PageHeader
        title="코스"
      />

      {error && <p className="text-destructive">코스를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({error})</p>}
      {courses?.length === 0 && <p className="text-muted-foreground">아직 공개된 코스가 없어요.</p>}

      {(loading || (courses && courses.length > 0)) && (
        <ul aria-label="코스 목록" aria-busy={loading || undefined} className="grid gap-4 sm:grid-cols-2">
          {loading && Array.from({ length: 4 }, (_, i) => <li key={i}><CourseCardSkeleton /></li>)}
          {courses?.map((course) => (
            <li key={course.id} className="flex">
              <CourseCard course={course} href={learnCoursePath(course.id)} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
