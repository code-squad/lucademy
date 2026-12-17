import { Check, UserMinus, UserPlus, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { EnrollmentState } from '../../../../../shared/models/index.ts'
import { coursesApi, enrollmentsApi } from '@/admin/api/index.ts'
import { BackLink, PageHeader, Panel, PickedBar, UserPicker, UserTableSkeleton } from '@/admin/components/index.ts'
import { coursePath, enrollmentNewPath } from '@/admin/utils/index.ts'
import { Button } from '@/common/components/ui/button'
import { useAsync } from '@/common/hooks/index.ts'

// /courses/:courseId/enrollments — 코스 수강생. (전체 수강생 계정은 왼쪽 메뉴의 '수강생')
// 위: 수강신청 — 수강생 화면에서 신청한 사람들. 골라서 승인(수강생이 된다)하거나 반려한다.
// 아래: 수강생 — 승인됐거나 관리자가 직접 등록한 사람들. 골라서 수강을 취소한다(계정은 그대로).
// 반려된 사람은 어느 표에도 없고, 수강생 화면에서 다시 신청할 수 있다.
export function EnrollmentListPage({ courseId }: { courseId: string }) {
  const course = useAsync(() => coursesApi.get(courseId), [courseId])
  const enrolled = useAsync(() => enrollmentsApi.list(courseId), [courseId])

  // 표의 날짜 칸: 신청자는 신청한 날, 수강생은 등록(승인)한 날
  const pending = enrolled.data?.filter((e) => e.status === 'pending').map((e) => ({ ...e.user, createdAt: e.createdAt }))
  const members = enrolled.data
    ?.filter((e) => e.status === 'approved')
    .map((e) => ({ ...e.user, createdAt: e.decidedAt || e.createdAt }))

  // 서버에 바꾼 뒤 다시 불러오지 않고 화면의 목록만 고친다 (to가 null이면 목록에서 뺀다)
  function move(ids: string[], to: EnrollmentState | null) {
    const picked = new Set(ids)
    const now = new Date().toISOString()
    enrolled.setData((list) => list
      ?.flatMap((e) => (!picked.has(e.user.id) ? [e] : to === null ? [] : [{ ...e, status: to, decidedAt: now }])) ?? null)
  }

  return (
    <>
      <BackLink href={coursePath(courseId)}>콘텐츠</BackLink>
      <PageHeader
        title="코스 수강생"
        description={course.data && `${course.data.title} · 수강생 ${members?.length ?? 0}명, 수강신청 ${pending?.length ?? 0}명`}
        loading={course.loading}
        action={
          <Button asChild>
            <a href={enrollmentNewPath(courseId)} className="no-underline">
              <UserPlus />
              수강생 직접 등록
            </a>
          </Button>
        }
      />

      {(course.error || enrolled.error) && (
        <p className="text-destructive">수강생을 불러오지 못했어요. ({course.error ?? enrolled.error})</p>
      )}

      <Section title="수강신청" count={pending?.length} description="수강생 화면에서 신청한 사람들이에요. 승인하면 수강생이 돼요.">
        {enrolled.loading && <UserTableSkeleton rows={2} dateLabel="신청한 날" />}
        {pending && (
          <UserPicker
            users={pending}
            dateLabel="신청한 날"
            emptyText="새 수강신청이 없어요."
            bar={(picked, clear) => (
              <PickedBar
                names={picked.map((u) => u.name)}
                onClear={clear}
                actions={[
                  {
                    key: 'approve',
                    icon: <Check />,
                    label: (n) => `${n}명 승인`,
                    run: async () => {
                      const ids = picked.map((u) => u.id)
                      await enrollmentsApi.approve(courseId, ids)
                      move(ids, 'approved')
                      clear()
                    },
                  },
                  {
                    key: 'reject',
                    icon: <X />,
                    label: (n) => `${n}명 반려`,
                    confirm: (who, n) => `${who}(${n}명)의 수강신청을 반려할까요? 반려된 사람은 다시 신청할 수 있어요.`,
                    destructive: true,
                    run: async () => {
                      const ids = picked.map((u) => u.id)
                      await enrollmentsApi.reject(courseId, ids)
                      move(ids, null)
                      clear()
                    },
                  },
                ]}
              />
            )}
          />
        )}
      </Section>

      <Section title="수강생" count={members?.length} description="승인했거나 직접 등록한 사람들이에요.">
        {enrolled.loading && <UserTableSkeleton dateLabel="등록한 날" />}
        {members && (
          <UserPicker
            users={members}
            dateLabel="등록한 날"
            emptyText="아직 이 코스의 수강생이 없어요. 수강신청을 승인하거나 '수강생 직접 등록'으로 넣을 수 있어요."
            bar={(picked, clear) => (
              <PickedBar
                names={picked.map((u) => u.name)}
                onClear={clear}
                actions={[{
                  key: 'unenroll',
                  icon: <UserMinus />,
                  label: (n) => `${n}명 수강 취소`,
                  confirm: (who, n) => `${who}(${n}명)의 수강을 취소할까요? 계정은 그대로 남아요.`,
                  destructive: true,
                  run: async () => {
                    const ids = picked.map((u) => u.id)
                    await enrollmentsApi.unenroll(courseId, ids)
                    move(ids, null)
                    clear()
                  },
                }]}
              />
            )}
          />
        )}
      </Section>
    </>
  )
}

// 표 하나와 그 위의 제목·설명
function Section({ title, count, description, children }: {
  title: string
  count?: number
  description: string
  children: ReactNode
}) {
  return (
    <section aria-label={title} className="flex max-w-4xl flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg leading-snug font-bold">
          {title}
          {count !== undefined && <span className="ml-1.5 text-muted-foreground">{count}</span>}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Panel>{children}</Panel>
    </section>
  )
}
