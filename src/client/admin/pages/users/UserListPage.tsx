import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { UserCreate } from '../../../../shared/models/index.ts'
import { usersApi } from '@/admin/api/index.ts'
import { PageHeader, Panel, UserBulkResult, UserSelectionBar, UserTable, UserTableSkeleton } from '@/admin/components/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { useAsync } from '@/common/hooks/index.ts'
import {
  DEFAULT_USER_SORT, nextUserSort, randomPassword, sortUsers, type UserSort, userNewPath, usersPath,
} from '@/admin/utils/index.ts'

// /a/users — 관리자가 만든 수강생 계정 목록.
// 이름·아이디로 찾고, 표 머리를 눌러 정렬하고, 여러 명을 골라 비밀번호를 초기화하거나 삭제한다.
// 비밀번호를 초기화하면 새 비밀번호를 이 화면에서만 보여주고 CSV로 내려받게 한다.
export function UserListPage() {
  const { data: loaded, error, loading } = useAsync(usersApi.list, [])
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<UserSort>(DEFAULT_USER_SORT)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [resetResult, setResetResult] = useState<UserCreate[] | null>(null)

  // 지운 계정은 다시 불러오지 않고 목록에서 뺀다
  const users = useMemo(() => loaded?.filter((u) => !removed.has(u.id)), [loaded, removed])
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!users) return users
    const found = q === '' ? users : users.filter((u) => u.name.toLowerCase().includes(q) || u.loginId.includes(q))
    return sortUsers(found, sort)
  }, [users, query, sort])
  const picked = users?.filter((u) => selected.has(u.id)) ?? []

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  // 보이는 줄이 모두 골라져 있으면 그 줄들을 빼고, 아니면 모두 넣는다 (검색으로 거른 줄만 다룬다)
  function toggleAll() {
    if (!shown) return
    const allPicked = shown.every((u) => selected.has(u.id))
    setSelected((s) => {
      const next = new Set(s)
      for (const u of shown) {
        if (allPicked) next.delete(u.id)
        else next.add(u.id)
      }
      return next
    })
  }

  async function resetPasswords() {
    const list = picked.map((u) => ({ ...u, password: randomPassword() }))
    await usersApi.resetPasswords(list.map(({ id, password }) => ({ id, password })))
    setResetResult(list.map(({ name, loginId, password }) => ({ name, loginId, password })))
    setSelected(new Set())
    window.scrollTo({ top: 0 })
  }

  async function remove() {
    const ids = picked.map((u) => u.id)
    await usersApi.remove(ids)
    setRemoved((r) => new Set([...r, ...ids]))
    setSelected(new Set())
  }

  if (resetResult) {
    return (
      <>
        <PageHeader title="수강생" description="새 비밀번호를 학생들에게 알려 주세요." />
        <div className="max-w-4xl">
          <UserBulkResult
            users={resetResult}
            doneHref={usersPath()}
            title={`${resetResult.length}명의 비밀번호를 새로 정했어요.`}
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="수강생"
        description={`전체 수강생 ${users?.length ?? 0}명`}
        loading={loading}
        action={
          <Button asChild>
            <a href={userNewPath()} className="no-underline">
              <Plus />
              수강생 추가
            </a>
          </Button>
        }
      />

      <Panel aria-label="수강생 목록" className="max-w-4xl">
        {users && users.length > 0 && (
          <div className="flex items-center gap-3 border-b border-border px-5 py-3">
            <div className="relative w-full max-w-72">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="이름이나 아이디로 찾기"
                aria-label="수강생 찾기"
                className="pl-8"
              />
            </div>
            {query.trim() && <span className="text-sm text-muted-foreground" aria-live="polite">{shown?.length ?? 0}명</span>}
          </div>
        )}
        {picked.length > 0 && (
          <UserSelectionBar
            names={picked.map((u) => u.name)}
            onReset={resetPasswords}
            onDelete={remove}
            onClear={() => setSelected(new Set())}
          />
        )}
        {error && <p className="p-5 text-destructive">수강생을 불러오지 못했어요. ({error})</p>}
        {loading && <UserTableSkeleton />}
        {users?.length === 0 && (
          <p className="p-5 text-muted-foreground">아직 수강생이 없어요. 수강생 추가에서 명단을 붙여넣어 한 번에 만들 수 있어요.</p>
        )}
        {shown && shown.length > 0 && (
          <UserTable
            users={shown}
            selected={selected}
            onToggle={toggle}
            onToggleAll={toggleAll}
            sort={sort}
            onSort={(key) => setSort((s) => nextUserSort(s, key))}
          />
        )}
        {users && users.length > 0 && shown?.length === 0 && (
          <p className="p-5 text-muted-foreground">"{query.trim()}"에 맞는 수강생이 없어요.</p>
        )}
      </Panel>
    </>
  )
}
