import type { Viewer } from '../../UserApp.tsx'
import { catalogApi } from '../../api/index.ts'
import {
  BackLink, type CourseTab, CourseStepList, type TaskAccess, CourseStepListSkeleton, CourseTabs, EnrollButton, MarkdownView, NoticeBoard, PageHeader,
} from '../../components/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { useCatalogAsync, useEnrollment } from '../../hooks/index.ts'
import { homePath, learnCoursePath, loginPath } from '../../utils/index.ts'

// 코스 화면. 누구나 본다(태스크 본문은 수강 승인된 수강생만 본다). 코스 설명 바로 아래에 수강신청 버튼(EnrollButton), 제목 아래 탭으로 내용을 고른다(CourseTabs).
//   /courses/:courseId           목차 탭: 스텝·태스크 목록. 태스크를 누르면 그 태스크 화면으로 간다.
//   /courses/:courseId/syllabus  강의계획서 탭: 읽기 좋은 너비(--reading-width)로 가운데에 둔다(태스크 본문과 같은 모양).
//   /courses/:courseId/notices   공지사항 탭: 게시판 목록(NoticeBoard). 공지 목록은 이 탭을 열 때만 따로 받는다.
// 목차·강의계획서 탭은 같은 코스 정보 한 번으로 그린다(강의계획서도 코스 정보에 함께 온다).
export function CoursePage({ courseId, tab, viewer }: { courseId: string; tab: CourseTab; viewer: Viewer }) {
  const detail = useCatalogAsync(() => catalogApi.get(courseId), [courseId])
  const enrollment = useEnrollment(courseId, viewer)
  const access: TaskAccess | undefined = viewer === null ? 'login'
    : enrollment.data?.status === 'approved' ? 'open'
      : enrollment.data ? 'locked'
        : undefined

  if (detail.notFound) {
    return (
      <PageHeader
        title="없는 코스예요"
        description={<>공개가 끝났거나 주소가 틀렸어요. <a href={homePath()} className="text-primary">코스 목록</a>에서 다시 골라 주세요.</>}
      />
    )
  }

  const course = detail.data?.course
  const syllabus = detail.data?.syllabus ?? ''
  return (
    <>
      <div className="flex flex-col gap-3">
        <BackLink href={homePath()}>코스 목록</BackLink>
        <PageHeader
          title={course?.title ?? <SkeletonTitle />}
          loading={detail.loading}
          description={course && <>{course.description && <>{course.description}<br /></>}스텝 {course.stepCount}개, 태스크 {course.taskCount}개</>}
        />
        {course && <EnrollButton courseId={courseId} viewer={viewer} enrollment={enrollment} />}
      </div>
      <CourseTabs courseId={courseId} current={tab} hasSyllabus={syllabus.trim() !== ''} />

      {detail.error && (
        <p className="text-destructive">코스를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({detail.error})</p>
      )}

      {tab === 'outline' && (
        <>
          {detail.loading && <CourseStepListSkeleton />}
          {detail.data && detail.data.course.taskCount > 0 && access === 'login' && (
            <p className="text-sm text-muted-foreground">
              태스크는 <a href={loginPath(window.location.pathname)} className="text-primary">로그인</a>하고 수강 승인을 받으면 볼 수 있어요.
            </p>
          )}
          {detail.data && detail.data.course.taskCount > 0 && access === 'locked' && (
            <p className="text-sm text-muted-foreground">태스크는 수강 승인을 받으면 볼 수 있어요.</p>
          )}
          {detail.data && <CourseStepList courseId={courseId} steps={detail.data.steps} access={access} />}
        </>
      )}

      {tab === 'notices' && <NoticeBoard courseId={courseId} />}

      {tab === 'syllabus' && (
        <div className="mx-auto w-full max-w-(--reading-width)">
          {detail.loading && (
            <div aria-busy="true" aria-label="강의계획서 불러오는 중" className="flex flex-col gap-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          )}
          {detail.data && (syllabus.trim() !== '' ? (
            <MarkdownView source={syllabus} />
          ) : (
            <p className="text-muted-foreground">
              아직 강의계획서가 없어요. <a href={learnCoursePath(courseId)} className="text-primary">목차</a>에서 바로 시작해 보세요.
            </p>
          ))}
        </div>
      )}
    </>
  )
}

function SkeletonTitle() {
  return <span aria-hidden="true" className="block h-[1lh] w-64 animate-pulse rounded-sm bg-muted" />
}
