import { catalogApi } from '../api/index.ts'
import { CourseCard, CourseCardSkeleton, PageHeader } from '../components/index.ts'
import { useAsync } from '../../common/hooks/index.ts'
import type { Viewer } from '../UserApp.tsx'
import { learnCoursePath, loginPath } from '../utils/index.ts'

// / — 첫 화면. 공개한 코스를 모두 보여준다.
// 코스를 누르면 로그인한 수강생은 그 코스로, 아니면 로그인 화면으로 간다(로그인한 뒤 그 코스로 돌아온다).
// 로그인 상태를 확인하는 중에 누르면 로그인 화면으로 가는데, 이미 로그인했으면 로그인 화면이 바로 코스로 넘긴다.
export function HomePage({ viewer }: { viewer: Viewer }) {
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
              <CourseCard course={course} href={viewer ? learnCoursePath(course.id) : loginPath(learnCoursePath(course.id))} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
