import { Search } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import type { User } from '../../../../shared/models/index.ts'
import { Input } from '@/common/components/ui/input'
import { DEFAULT_USER_SORT, nextUserSort, sortUsers, type UserSort } from '../../utils/index.ts'
import { UserTable } from '../user/UserTable.tsx'

// 수강생을 찾아서 여러 명 고르는 표: 검색 · 정렬 · 체크박스. 고른 사람이 있으면 표 위에 bar(고른 사람, 선택 해제)를 그린다.
// 코스 수강생 목록(수강 취소)과 수강생 등록 화면이 함께 쓴다. 날짜 칸은 users의 createdAt(이름은 dateLabel).
export function UserPicker({ users, dateLabel, emptyText, bar }: {
  users: User[]
  dateLabel?: string
  /** 사람이 한 명도 없을 때 보여줄 말 */
  emptyText: ReactNode
  bar: (picked: User[], clear: () => void) => ReactNode
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<UserSort>(DEFAULT_USER_SORT)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    const found = q === '' ? users : users.filter((u) => u.name.toLowerCase().includes(q) || u.loginId.includes(q))
    return sortUsers(found, sort)
  }, [users, query, sort])
  const picked = users.filter((u) => selected.has(u.id))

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

  if (users.length === 0) return <p className="p-5 text-muted-foreground">{emptyText}</p>

  return (
    <>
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
        {query.trim() && <span className="text-sm text-muted-foreground" aria-live="polite">{shown.length}명</span>}
      </div>
      {picked.length > 0 && bar(picked, () => setSelected(new Set()))}
      {shown.length > 0 ? (
        <UserTable
          users={shown}
          selected={selected}
          onToggle={toggle}
          onToggleAll={toggleAll}
          sort={sort}
          onSort={(key) => setSort((s) => nextUserSort(s, key))}
          dateLabel={dateLabel}
        />
      ) : (
        <p className="p-5 text-muted-foreground">"{query.trim()}"에 맞는 수강생이 없어요.</p>
      )}
    </>
  )
}
