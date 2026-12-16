import type { Viewer } from '../../UserApp.tsx'
import { catalogApi } from '../../api/index.ts'
import { BackLink, CourseStepList, CourseStepListSkeleton, PageHeader } from '../../components/index.ts'
import { useLearnerAsync } from '../../hooks/index.ts'
import { homePath } from '../../utils/index.ts'

// /courses/:courseId — 코스의 스텝·태스크 목록. 로그인한 수강생만 본다. 태스크를 누르면 그 태스크 화면으로 간다.
export function CoursePage({ courseId, viewer }: { courseId: string; viewer: Viewer }) {
  const detail = useLearnerAsync(viewer, () => catalogApi.get(courseId), [courseId])

  if (!viewer) return null
  if (detail.notFound) {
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
      {detail.error && (
        <p className="text-destructive">코스를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({detail.error})</p>
      )}
      {detail.loading && <CourseStepListSkeleton />}
      {detail.data && <CourseStepList courseId={courseId} steps={detail.data.steps} />}
    </>
  )
}

function SkeletonTitle() {
  return <span aria-hidden="true" className="block h-[1lh] w-64 animate-pulse rounded-sm bg-muted" />
}
