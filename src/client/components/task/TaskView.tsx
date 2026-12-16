import { Pencil, X } from 'lucide-react'
import { type Ref } from 'react'
import type { Task } from '../../../shared/models/index.ts'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { taskEditPath } from '../../utils/index.ts'
import { SkeletonText } from '../common/SkeletonText.tsx'
import { MarkdownView } from '../markdown/MarkdownView.tsx'

// 목차에서 고른 태스크의 내용. 머리에는 번호·제목과 수정·닫기 버튼, 본문은 마크다운을 바꿔 보여준다.
// headingRef: 패널이 열릴 때 포커스를 옮길 제목(키보드·화면 읽기 사용자가 바로 내용으로 온다).
export function TaskView({ courseId, number, task, onClose, headingRef }: {
  courseId: string
  number: string
  task: Task
  onClose: () => void
  headingRef?: Ref<HTMLHeadingElement>
}) {
  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[13px] text-muted-foreground tabular-nums">태스크 {number}</span>
          <h2 ref={headingRef} tabIndex={-1} className="text-lg leading-snug font-bold outline-none">{task.title}</h2>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button asChild variant="outline">
            <a href={taskEditPath(courseId, task.id)} className="no-underline">
              <Pencil />
              수정
            </a>
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="태스크 닫기" title="닫기 (Esc)">
            <X />
          </Button>
        </div>
      </div>

      {task.content.trim() ? (
        <MarkdownView source={task.content} />
      ) : (
        <p className="text-muted-foreground">아직 내용이 없어요. 수정을 눌러 내용을 써 보세요.</p>
      )}
    </div>
  )
}

// 목차를 불러오는 동안: 머리와 본문 몇 줄 자리
export function TaskViewSkeleton() {
  return (
    <div aria-busy="true" aria-label="태스크 불러오는 중" className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-0.5">
        <div className="text-[13px]"><SkeletonText className="w-16" /></div>
        <div className="text-lg leading-snug"><SkeletonText className="w-1/2" /></div>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}
