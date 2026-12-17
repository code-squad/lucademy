import { BookOpen, Clock, UserPlus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import type { EnrollmentStatus } from '../../../../shared/models/index.ts'
import type { Viewer } from '../../UserApp.tsx'
import { catalogApi } from '../../api/index.ts'
import { Button } from '@/common/components/ui/button'
import type { AsyncState } from '@/common/hooks/index.ts'
import { loginPath } from '../../utils/index.ts'

// 코스 설명 바로 아래의 수강신청 버튼.
//   로그인 안 함 → 로그인 화면으로 간다(로그인하면 이 코스로 돌아와서 한 번 더 누른다)
//   로그인 함   → 누르면 수강신청이 들어가고 '승인 대기 중'이 된다. 관리자가 승인하면 '수강 중'.
//                 반려되면 그 사실을 알리고 '다시 신청' 버튼을 보여준다.
// 로그인 상태를 아직 모르면(viewer === undefined) 아무것도 그리지 않는다.
// 수강 상태(enrollment)는 코스 화면이 useEnrollment로 받아 넘긴다(목차의 태스크 잠금과 같은 값을 쓰려고).
export function EnrollButton({ courseId, viewer, enrollment }: {
  courseId: string
  viewer: Viewer
  enrollment: AsyncState<EnrollmentStatus | null>
}) {
  if (viewer === undefined) return null
  if (viewer === null) {
    return (
      <Button asChild className="self-start">
        <a href={loginPath(window.location.pathname)} className="no-underline">
          <UserPlus />
          수강신청
        </a>
      </Button>
    )
  }
  return <SignedInEnrollButton courseId={courseId} status={enrollment} />
}

function SignedInEnrollButton({ courseId, status }: { courseId: string; status: AsyncState<EnrollmentStatus | null> }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function enroll() {
    setBusy(true)
    setError(null)
    try {
      status.setData(await catalogApi.enroll(courseId))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  // 상태를 불러오지 못하면 버튼을 숨긴다(코스 내용은 그대로 볼 수 있으니까)
  if (!status.data) return null
  const { status: state } = status.data
  if (state === 'approved') return <StatePill icon={<BookOpen aria-hidden="true" />}>수강 중</StatePill>
  if (state === 'pending') {
    return (
      <div className="flex flex-col items-start gap-1">
        <StatePill icon={<Clock aria-hidden="true" />}>승인 대기 중</StatePill>
        <p className="text-sm text-muted-foreground">관리자가 승인하면 수강생이 돼요.</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-start gap-1">
      <Button onClick={enroll} disabled={busy}>
        <UserPlus />
        {busy ? '신청하는 중...' : state === 'rejected' ? '다시 신청' : '수강신청'}
      </Button>
      {state === 'rejected' && !error && <p className="text-sm text-muted-foreground">지난 수강신청이 반려됐어요. 다시 신청할 수 있어요.</p>}
      {error && <p role="alert" className="text-sm text-destructive">신청하지 못했어요. ({error})</p>}
    </div>
  )
}

// 누를 수 없는 상태 표시 (수강 중 · 승인 대기 중). 버튼과 같은 높이.
function StatePill({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span
      role="status"
      className="inline-flex h-9 items-center gap-1.5 self-start rounded-md bg-secondary px-3 text-sm font-medium text-secondary-foreground [&>svg]:size-4"
    >
      {icon}
      {children}
    </span>
  )
}
