import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import type { Course } from '../../../../shared/models/index.ts'
import { Skeleton } from '@/common/components/ui/skeleton'
import { EditLink } from '../../../common/components/common/EditLink.tsx'
import { SkeletonText } from '../../../common/components/common/SkeletonText.tsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/common/components/ui/table'
import { cn } from '@/common/lib/utils'
import { type CourseSort, type CourseSortKey, courseEditPath, formatDate, nextCourseSort, sortCourses } from '../../utils/index.ts'
import { StatusBadge } from './StatusBadge.tsx'

const head = 'h-11 bg-muted text-[13px] font-medium text-muted-foreground'

const columns: { key: CourseSortKey; label: string; className: string }[] = [
  { key: 'title', label: '코스', className: 'w-[60%] px-5' },
  { key: 'status', label: '상태', className: 'w-[18%] px-2' },
  { key: 'createdAt', label: '만든 날', className: 'w-[22%] px-2' },
]

// 마지막 열: 줄에 마우스를 올리면 나오는 연필(코스 수정) 자리
const editCell = 'w-12 py-4 pr-4 pl-0'

// 표 머리. sort/onSort를 넘기면 머리 글자를 눌러 정렬할 수 있다(불러오는 중에는 넘기지 않는다).
function CourseTableHeader({ sort, onSort }: {
  sort?: CourseSort | null
  onSort?: (key: CourseSortKey) => void
}) {
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent">
        {columns.map(({ key, label, className }) => {
          const direction = sort?.key === key ? sort.direction : undefined
          const Icon = direction === 'asc' ? ArrowUp : direction === 'desc' ? ArrowDown : ChevronsUpDown
          return (
            <TableHead
              key={key}
              className={cn(head, className)}
              aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}
            >
              {onSort ? (
                <button
                  type="button"
                  onClick={() => onSort(key)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1 hover:text-foreground',
                    direction && 'text-foreground',
                  )}
                >
                  {label}
                  <Icon aria-hidden="true" className={cn('size-3.5', !direction && 'opacity-40')} />
                </button>
              ) : label}
            </TableHead>
          )
        })}
        <TableHead className={cn(head, editCell)}><span className="sr-only">수정</span></TableHead>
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
              {/* 실제 행의 제목·설명과 같은 줄 높이(leading-5 × 2) */}
              <div className="flex flex-col leading-5">
                <SkeletonText className="w-2/5" />
                <div className="text-[13px]"><SkeletonText className="w-3/5" /></div>
              </div>
            </TableCell>
            <TableCell className="px-2 py-4"><Skeleton className="h-5 w-10 rounded-full" /></TableCell>
            <TableCell className="px-2 py-4"><SkeletonText className="w-20" /></TableCell>
            <TableCell className={editCell} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

// 코스 표. 행을 누르면 그 코스를 선택한다(오른쪽에 목차가 나온다). 줄 끝 연필은 코스 수정 페이지로 이동한다.
export function CourseTable({ courses, selectedId, onSelect }: {
  courses: Course[]
  selectedId?: string
  onSelect: (id: string) => void
}) {
  const [sort, setSort] = useState<CourseSort | null>(null)

  return (
    <Table className="text-sm">
      <CourseTableHeader sort={sort} onSort={(key) => setSort((s) => nextCourseSort(s, key))} />
      <TableBody>
        {sortCourses(courses, sort).map((course) => {
          const selected = course.id === selectedId
          return (
            <TableRow
              key={course.id}
              data-state={selected ? 'selected' : undefined}
              onClick={() => onSelect(course.id)}
              className={cn(
                'group cursor-pointer hover:bg-accent/60',
                selected && 'bg-accent shadow-[inset_3px_0_0_var(--primary)] hover:bg-accent data-[state=selected]:bg-accent',
              )}
            >
              <TableCell className="px-5 py-4 whitespace-normal">
                {/* 키보드로도 선택할 수 있도록 제목은 버튼으로 둔다 */}
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={(e) => { e.stopPropagation(); onSelect(course.id) }}
                  // 제목 + 설명 두 줄(leading-5 × 2 = h-10) 높이를 항상 차지한다.
                  // 설명이 없으면 제목이 그 높이의 세로 가운데에 온다.
                  className="flex min-h-10 w-full cursor-pointer flex-col justify-center text-left"
                >
                  <span className="leading-5 font-semibold text-foreground">{course.title}</span>
                  {course.description && (
                    <span className="line-clamp-1 text-[13px] leading-5 text-muted-foreground">
                      {course.description}
                    </span>
                  )}
                </button>
              </TableCell>
              <TableCell className="px-2 py-4">
                <StatusBadge status={course.status} />
              </TableCell>
              <TableCell className="px-2 py-4 text-muted-foreground">{formatDate(course.createdAt)}</TableCell>
              <TableCell className={editCell}>
                <EditLink href={courseEditPath(course.id)} label={`${course.title} 코스 수정`} alwaysVisible={selected} />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
