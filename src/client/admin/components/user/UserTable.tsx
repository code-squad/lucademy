import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import type { User } from '../../../../shared/models/index.ts'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/common/components/ui/table'
import { cn } from '@/common/lib/utils'
import { formatDate, type UserSort, type UserSortKey } from '../../utils/index.ts'
import { SkeletonText } from '../../../common/components/common/SkeletonText.tsx'

const head = 'h-11 bg-muted text-[13px] font-medium text-muted-foreground'
const checkbox = 'size-4 cursor-pointer accent-primary align-middle'

// 누르면 정렬되는 머리. 지금 정렬 중인 칸은 화살표로 방향을 보여주고, 아니면 흐린 위아래 화살표.
function SortHead({ column, sort, onSort, className, children }: {
  column: UserSortKey
  sort?: UserSort
  onSort?: (key: UserSortKey) => void
  className: string
  children: ReactNode
}) {
  const active = sort?.key === column
  const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <TableHead
      className={cn(head, className)}
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
    >
      {onSort ? (
        <button
          type="button"
          onClick={() => onSort(column)}
          className={cn(
            '-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 hover:bg-background hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            active && 'text-foreground',
          )}
        >
          {children}
          <Icon aria-hidden="true" className={cn('size-3.5', !active && 'opacity-40')} />
        </button>
      ) : children}
    </TableHead>
  )
}

// 선택 칸 + 이름 · 아이디 · 날짜 (정렬 가능). 날짜 칸 이름은 dateLabel (기본 '만든 날', 코스 수강생 표는 '등록한 날')
function UserTableHeader({ all, some, onToggleAll, sort, onSort, dateLabel = '만든 날' }: {
  all?: boolean
  some?: boolean
  onToggleAll?: () => void
  sort?: UserSort
  onSort?: (key: UserSortKey) => void
  dateLabel?: string
}) {
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent">
        <TableHead className={cn(head, 'w-12 pl-5')}>
          {onToggleAll && (
            <input
              type="checkbox"
              checked={all}
              ref={(el) => { if (el) el.indeterminate = !all && !!some }}
              onChange={onToggleAll}
              aria-label="보이는 수강생 모두 선택"
              className={checkbox}
            />
          )}
        </TableHead>
        <SortHead column="name" sort={sort} onSort={onSort} className="w-[38%] px-2">이름</SortHead>
        <SortHead column="loginId" sort={sort} onSort={onSort} className="w-[32%] px-2">아이디</SortHead>
        <SortHead column="createdAt" sort={sort} onSort={onSort} className="pr-5 pl-2">{dateLabel}</SortHead>
      </TableRow>
    </TableHeader>
  )
}

// 불러오는 동안: 표 머리는 그대로, 행 자리에 회색 막대
export function UserTableSkeleton({ rows = 3, dateLabel }: { rows?: number; dateLabel?: string }) {
  return (
    <Table aria-label="수강생 목록 불러오는 중" aria-busy="true" className="text-sm">
      <UserTableHeader dateLabel={dateLabel} />
      <TableBody>
        {Array.from({ length: rows }, (_, i) => (
          <TableRow key={i} className="hover:bg-transparent">
            <TableCell className="pl-5" />
            <TableCell className="px-2 py-4"><SkeletonText className="w-24" /></TableCell>
            <TableCell className="px-2 py-4"><SkeletonText className="w-20" /></TableCell>
            <TableCell className="py-4 pr-5 pl-2"><SkeletonText className="w-20" /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

// 수강생 표. 줄을 눌러도 선택이 바뀐다(체크박스가 작아서). 머리의 체크박스는 지금 보이는 줄 전체를 고른다.
// users는 이미 정렬된 순서로 받는다. 머리를 누르면 onSort로 알린다. 날짜 칸은 users의 createdAt을 보여준다(이름은 dateLabel).
export function UserTable({ users, selected, onToggle, onToggleAll, sort, onSort, dateLabel }: {
  users: User[]
  sort: UserSort
  onSort: (key: UserSortKey) => void
  selected: Set<string>
  onToggle: (id: string) => void
  onToggleAll: () => void
  dateLabel?: string
}) {
  const count = users.filter((u) => selected.has(u.id)).length
  return (
    <Table className="text-sm">
      <UserTableHeader all={count > 0 && count === users.length} some={count > 0} onToggleAll={onToggleAll} sort={sort} onSort={onSort} dateLabel={dateLabel} />
      <TableBody>
        {users.map((user) => {
          const checked = selected.has(user.id)
          return (
            <TableRow
              key={user.id}
              onClick={() => onToggle(user.id)}
              data-state={checked ? 'selected' : undefined}
              className="cursor-pointer data-[state=selected]:bg-accent"
            >
              <TableCell className="py-4 pl-5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(user.id)}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${user.name} 선택`}
                  className={checkbox}
                />
              </TableCell>
              <TableCell className="px-2 py-4 font-semibold">{user.name}</TableCell>
              <TableCell className="px-2 py-4"><code className="text-[13px]">{user.loginId}</code></TableCell>
              <TableCell className="py-4 pr-5 pl-2 text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
