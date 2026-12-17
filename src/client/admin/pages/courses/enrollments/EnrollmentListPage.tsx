import { UserMinus, UserPlus } from 'lucide-react'
import { useMemo } from 'react'
import { coursesApi, enrollmentsApi } from '@/admin/api/index.ts'
import { BackLink, PageHeader, Panel, PickedBar, UserPicker, UserTableSkeleton } from '@/admin/components/index.ts'
import { coursePath, enrollmentNewPath } from '@/admin/utils/index.ts'
import { Button } from '@/common/components/ui/button'
import { useAsync } from '@/common/hooks/index.ts'

// /courses/:courseId/enrollments — 코스의 수강생 목록. 여러 명을 골라 수강을 취소하고, '수강생 등록'으로 더 넣는다.
// 수강 취소는 이 코스의 등록만 지우고 계정은 그대로 둔다(계정 삭제는 수강생 메뉴에서 한다).
export function EnrollmentListPage({ courseId }: { courseId: string }) {
  const course = useAsync(() => coursesApi.get(courseId), [courseId])
  const enrolled = useAsync(() => enrollmentsApi.list(courseId), [courseId])
  // 표의 날짜 칸에 등록한 날을 보여준다
  const users = useMemo(() => enrolled.data?.map((e) => ({ ...e.user, createdAt: e.enrolledAt })), [enrolled.data])

  async function unenroll(ids: string[]) {
    await enrollmentsApi.unenroll(courseId, ids)
    const gone = new Set(ids)
    enrolled.setData((list) => list?.filter((e) => !gone.has(e.user.id)) ?? null)
  }

  return (
    <>
      <BackLink href={coursePath(courseId)}>콘텐츠</BackLink>
      <PageHeader
        title="수강생"
        description={course.data && `${course.data.title} · ${users?.length ?? 0}명`}
        loading={course.loading}
        action={
          <Button asChild>
            <a href={enrollmentNewPath(courseId)} className="no-underline">
              <UserPlus />
              수강생 등록
            </a>
          </Button>
        }
      />

      {(course.error || enrolled.error) && (
        <p className="text-destructive">수강생을 불러오지 못했어요. ({course.error ?? enrolled.error})</p>
      )}
      <Panel aria-label="코스 수강생 목록" className="max-w-4xl">
        {enrolled.loading && <UserTableSkeleton dateLabel="등록한 날" />}
        {users && (
          <UserPicker
            users={users}
            dateLabel="등록한 날"
            emptyText="아직 이 코스에 등록된 수강생이 없어요. '수강생 등록'에서 고를 수 있어요."
            bar={(picked, clear) => (
              <PickedBar
                names={picked.map((u) => u.name)}
                icon={<UserMinus />}
                label={(n) => `${n}명 수강 취소`}
                confirm={(who, n) => `${who}(${n}명)의 수강을 취소할까요? 계정은 그대로 남아요.`}
                destructive
                onAction={async () => { await unenroll(picked.map((u) => u.id)); clear() }}
                onClear={clear}
              />
            )}
          />
        )}
      </Panel>
    </>
  )
}
