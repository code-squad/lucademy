import { UserPlus } from 'lucide-react'
import { useMemo } from 'react'
import { coursesApi, enrollmentsApi, usersApi } from '@/admin/api/index.ts'
import { BackLink, PageHeader, Panel, PickedBar, UserPicker, UserTableSkeleton } from '@/admin/components/index.ts'
import { enrollmentsPath, userNewPath } from '@/admin/utils/index.ts'
import { useAsync } from '@/common/hooks/index.ts'

// /courses/:courseId/enrollments/new — 수강생 직접 등록. 아직 이 코스의 수강생이 아닌 계정 중에서 여러 명을 골라 바로 수강생으로 넣는다.
// 수강신청 중인 사람은 코스 수강생 화면에서 승인하므로 여기서는 뺀다. 반려된 사람은 여기서 넣을 수 있다.
// 계정이 없는 사람은 먼저 수강생 메뉴에서 계정을 만든다. 등록하면 코스 수강생 목록으로 돌아간다.
export function EnrollmentNewPage({ courseId }: { courseId: string }) {
  const course = useAsync(() => coursesApi.get(courseId), [courseId])
  const users = useAsync(usersApi.list, [])
  const enrolled = useAsync(() => enrollmentsApi.list(courseId), [courseId])
  const back = enrollmentsPath(courseId)

  const candidates = useMemo(() => {
    if (!users.data || !enrolled.data) return null
    const already = new Set(enrolled.data.filter((e) => e.status !== 'rejected').map((e) => e.user.id))
    return users.data.filter((u) => !already.has(u.id))
  }, [users.data, enrolled.data])
  const error = course.error ?? users.error ?? enrolled.error

  return (
    <>
      <BackLink href={back}>코스 수강생</BackLink>
      <PageHeader
        title="수강생 직접 등록"
        description={course.data && `${course.data.title} · 등록할 수 있는 수강생 ${candidates?.length ?? 0}명`}
        loading={course.loading}
      />
      <p className="-mt-4 text-sm text-muted-foreground">
        목록에 없는 사람은 계정부터 만들어야 해요. <a href={userNewPath()} className="text-primary">수강생 계정 만들기</a>
      </p>

      {error && <p className="text-destructive">수강생을 불러오지 못했어요. ({error})</p>}
      <Panel aria-label="등록할 수 있는 수강생" className="max-w-4xl">
        {!candidates && !error && <UserTableSkeleton />}
        {candidates && (
          <UserPicker
            users={candidates}
            emptyText={
              users.data?.length === 0
                ? '아직 수강생 계정이 없어요. 수강생 메뉴에서 계정을 먼저 만들어 주세요.'
                : '모든 계정이 이미 이 코스의 수강생이거나 수강신청 중이에요.'
            }
            bar={(picked, clear) => (
              <PickedBar
                names={picked.map((u) => u.name)}
                onClear={clear}
                actions={[{
                  key: 'enroll',
                  icon: <UserPlus />,
                  label: (n) => `${n}명 등록`,
                  run: async () => {
                    await enrollmentsApi.enroll(courseId, picked.map((u) => u.id))
                    window.location.assign(back)
                  },
                }]}
              />
            )}
          />
        )}
      </Panel>
    </>
  )
}
