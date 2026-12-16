import type { Course } from '../../../shared/models/index.ts'
import { Skeleton } from '@/components/ui/skeleton'
import { SkeletonText } from '../common/SkeletonText.tsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatDate } from '../../utils/index.ts'
import { StatusBadge } from './StatusBadge.tsx'

const head = 'h-11 bg-muted text-[13px] font-medium text-muted-foreground'

// 코스 표. 행을 누르면 그 코스를 선택한다(오른쪽에 목차가 나온다).
function CourseTableHeader() {
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent">
        <TableHead className={`${head} w-[60%] px-5`}>코스</TableHead>
        <TableHead className={`${head} w-[18%] px-2`}>상태</TableHead>
        <TableHead className={`${head} w-[22%] pr-5 pl-2`}>만든 날</TableHead>
      </TableRow>
    </TableHeader>
  )
}

// 불러오는 동안: 표 머리는 그대로, 행 자리에 회색 막대
export function CourseTableSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Table aria-label="코스 목록 불러오는 중" aria-busy="true" className="text-sm">
      <CourseTableHeader />
      <TableBody>
        {Array.from({ length: rows }, (_, i) => (
          <TableRow key={i} className="hover:bg-transparent">
            <TableCell className="px-5 py-4">
              <div className="flex flex-col">
                <SkeletonText className="w-2/5" />
                <div className="text-[13px]"><SkeletonText className="w-3/5" /></div>
              </div>
            </TableCell>
            <TableCell className="px-2 py-4"><Skeleton className="h-5 w-10 rounded-full" /></TableCell>
            <TableCell className="py-4 pr-5 pl-2"><SkeletonText className="w-20" /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function CourseTable({ courses, selectedId, onSelect }: {
  courses: Course[]
  selectedId?: string
  onSelect: (id: string) => void
}) {
  return (
    <Table className="text-sm">
      <CourseTableHeader />
      <TableBody>
        {courses.map((course) => {
          const selected = course.id === selectedId
          return (
            <TableRow
              key={course.id}
              data-state={selected ? 'selected' : undefined}
              onClick={() => onSelect(course.id)}
              className={cn(
                'cursor-pointer hover:bg-accent/60',
                selected && 'bg-accent shadow-[inset_3px_0_0_var(--primary)] hover:bg-accent data-[state=selected]:bg-accent',
              )}
            >
              <TableCell className="px-5 py-4 whitespace-normal">
                {/* 키보드로도 선택할 수 있도록 제목은 버튼으로 둔다 */}
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={(e) => { e.stopPropagation(); onSelect(course.id) }}
                  className="flex cursor-pointer flex-col text-left"
                >
                  <span className="font-semibold text-foreground">{course.title}</span>
                  {course.description && (
                    <span className="text-[13px] text-muted-foreground">{course.description}</span>
                  )}
                </button>
              </TableCell>
              <TableCell className="px-2 py-4">
                <StatusBadge status={course.status} />
              </TableCell>
              <TableCell className="py-4 pr-5 pl-2 text-muted-foreground">{formatDate(course.createdAt)}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
