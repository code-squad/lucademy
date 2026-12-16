import { useEffect } from 'react'
import type { CourseDetail } from '../../../shared/models/index.ts'
import type { Viewer } from '../UserApp.tsx'
import { catalogApi } from '../api/index.ts'
import { BackLink, CourseStepList, CourseStepListSkeleton, PageHeader } from '../components/index.ts'
import { RequestError } from '../../common/api/index.ts'
import { useAsync } from '../../common/hooks/index.ts'
import { homePath, loginPath } from '../utils/index.ts'

// /courses/:courseId — 코스의 스텝·태스크 목록. 로그인한 수강생만 본다
// (아니면 로그인 화면으로 보내고, 로그인한 뒤 여기로 돌아온다).
export function CoursePage({ courseId, viewer }: { courseId: string; viewer: Viewer }) {
  // 로그인한 것을 확인한 뒤에만 부른다 (로그인 전에 부르면 401이 난다)
  const detail = useAsync<CourseDetail>(
    () => (viewer ? catalogApi.get(courseId) : new Promise(() => {})),
    [courseId, !!viewer],
  )
  const notFound = detail.rawError instanceof RequestError && detail.rawError.status === 404

  useEffect(() => {
    const signedOut = viewer === null || (detail.rawError instanceof RequestError && detail.rawError.status === 401)
    if (signedOut) window.location.replace(loginPath(window.location.pathname))
  }, [viewer, detail.rawError])

  if (!viewer) return null
  if (notFound) {
    return (
      <PageHeader
        title="없는 코스예요"
        description={<>공개가 끝났거나 주소가 틀렸어요. <a href={homePath()} className="text-primary">코스 목록</a>에서 다시 골라 주세요.</>}
      />
    )
  }

  const course = detail.data?.course
  return (
    <>
      <div className="flex flex-col gap-3">
        <BackLink href={homePath()}>코스 목록</BackLink>
        <PageHeader
          title={course?.title ?? <SkeletonTitle />}
          loading={detail.loading}
          description={course && <>{course.description && <>{course.description}<br /></>}스텝 {course.stepCount}개, 태스크 {course.taskCount}개</>}
        />
      </div>
      {detail.error && !notFound && (
        <p className="text-destructive">코스를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({detail.error})</p>
      )}
      {detail.loading && <CourseStepListSkeleton />}
      {detail.data && <CourseStepList steps={detail.data.steps} />}
    </>
  )
}

function SkeletonTitle() {
  return <span aria-hidden="true" className="block h-[1lh] w-64 animate-pulse rounded-sm bg-muted" />
}
