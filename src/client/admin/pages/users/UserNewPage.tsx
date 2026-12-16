import { useMemo, useState } from 'react'
import type { UserCreate } from '../../../../shared/models/index.ts'
import { usersApi } from '@/admin/api/index.ts'
import { BackLink, PageHeader, UserBulkForm, UserBulkResult } from '@/admin/components/index.ts'
import { useAsync } from '@/common/hooks/index.ts'
import { usersPath } from '@/admin/utils/index.ts'

// /a/users/new — 명단을 붙여넣어 수강생 여러 명을 한 번에 만든다.
// 만들고 나면 같은 화면에서 아이디·처음 비밀번호를 보여주고 CSV로 내려받게 한다(비밀번호는 이때만 볼 수 있다).
export function UserNewPage() {
  const { data: users, error } = useAsync(usersApi.list, [])
  const existingIds = useMemo(() => (users ? new Set(users.map((u) => u.loginId)) : null), [users])
  const [created, setCreated] = useState<UserCreate[] | null>(null)

  return (
    <>
      <BackLink href={usersPath()}>수강생</BackLink>
      <PageHeader
        title="수강생 추가"
        description={created ? '만든 계정을 학생들에게 나눠 주세요.' : '명단을 붙여넣으면 계정을 한 번에 만들어요. 비밀번호는 자동으로 정해져요.'}
      />
      {error && <p className="text-destructive">이미 있는 수강생을 불러오지 못했어요. ({error})</p>}
      <div className="flex max-w-4xl flex-col">
        {created ? (
          <UserBulkResult users={created} doneHref={usersPath()} />
        ) : (
          <UserBulkForm
            existingIds={existingIds}
            cancelHref={usersPath()}
            onSave={async (list) => {
              await usersApi.create(list)
              setCreated(list)
              window.scrollTo({ top: 0 })
            }}
          />
        )}
      </div>
    </>
  )
}
