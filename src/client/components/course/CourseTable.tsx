import type { Course } from '../../../shared/models/index.ts'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '../../utils/index.ts'
import { StatusBadge } from './StatusBadge.tsx'

const head = 'h-11 bg-muted text-[13px] font-medium text-muted-foreground'

export function CourseTable({ courses }: { courses: Course[] }) {
  return (
    <Table className="text-sm">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={`${head} w-[60%] px-5`}>코스</TableHead>
          <TableHead className={`${head} w-[18%] px-2`}>상태</TableHead>
          <TableHead className={`${head} w-[22%] pr-5 pl-2`}>만든 날</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {courses.map((course) => (
          <TableRow key={course.id} className="hover:bg-accent">
            <TableCell className="px-5 py-4 whitespace-normal">
              <a href={`/courses/${course.id}`} className="flex flex-col no-underline">
                <span className="font-semibold text-foreground">{course.title}</span>
                {course.description && (
                  <span className="text-[13px] text-muted-foreground">{course.description}</span>
                )}
              </a>
            </TableCell>
            <TableCell className="px-2 py-4">
              <StatusBadge status={course.status} />
            </TableCell>
            <TableCell className="py-4 pr-5 pl-2 text-muted-foreground">{formatDate(course.createdAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
