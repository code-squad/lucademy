import type { User } from '../../../shared/models/index.ts'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatDate } from '../../utils/index.ts'
import { SkeletonText } from '../common/SkeletonText.tsx'

const head = 'h-11 bg-muted text-[13px] font-medium text-muted-foreground'
const checkbox = 'size-4 cursor-pointer accent-primary align-middle'

// 선택 칸 + 이름 · 아이디 · 만든 날
function UserTableHeader({ all, some, onToggleAll }: { all?: boolean; some?: boolean; onToggleAll?: () => void }) {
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
        <TableHead className={cn(head, 'w-[38%] px-2')}>이름</TableHead>
        <TableHead className={cn(head, 'w-[32%] px-2')}>아이디</TableHead>
        <TableHead className={cn(head, 'pr-5 pl-2')}>만든 날</TableHead>
      </TableRow>
    </TableHeader>
  )
}

// 불러오는 동안: 표 머리는 그대로, 행 자리에 회색 막대
export function UserTableSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Table aria-label="수강생 목록 불러오는 중" aria-busy="true" className="text-sm">
      <UserTableHeader />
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
export function UserTable({ users, selected, onToggle, onToggleAll }: {
  users: User[]
  selected: Set<string>
  onToggle: (id: string) => void
  onToggleAll: () => void
}) {
  const count = users.filter((u) => selected.has(u.id)).length
  return (
    <Table className="text-sm">
      <UserTableHeader all={count > 0 && count === users.length} some={count > 0} onToggleAll={onToggleAll} />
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
