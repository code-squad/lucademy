import { Pencil } from 'lucide-react'
import { type Ref } from 'react'
import type { Task } from '../../../../shared/models/index.ts'
import { Button } from '@/common/components/ui/button'
import { Skeleton } from '@/common/components/ui/skeleton'
import { taskEditPath } from '../../utils/index.ts'
import { BackIconButton } from '../../../common/components/common/BackLink.tsx'
import { SkeletonText } from '../../../common/components/common/SkeletonText.tsx'
import { MarkdownView } from '../../../common/components/markdown/MarkdownView.tsx'

// 목차에서 고른 태스크의 내용. 위는 제목과 수정 버튼(머리), 아래는 마크다운 본문으로 선을 그어 나눈다.
// 넓은 화면에서는 왼쪽 목차 머리의 '←'로 닫는다. 좁은 화면은 목차가 숨으므로 여기 제목 왼쪽의 '←'로 닫는다.
// headingRef: 패널이 열릴 때 포커스를 옮길 제목(키보드·화면 읽기 사용자가 바로 내용으로 온다).
export function TaskView({ courseId, task, onClose, headingRef }: {
  courseId: string
  task: Task
  onClose: () => void
  headingRef?: Ref<HTMLHeadingElement>
}) {
  return (
    <article>
      <header className="flex items-start justify-between gap-3 border-b px-6 py-5">
        <div className="flex min-w-0 items-start gap-1">
          {/* 버튼들은 제목 첫 줄의 가운데에 맞춘다(제목이 여러 줄이 되어도) */}
          <BackIconButton onClick={onClose} label="목차로" className="-ml-2 mt-[calc((var(--reading-title-size)*var(--reading-title-leading)-1.75rem)/2)] xl:hidden" />
          <h2 ref={headingRef} tabIndex={-1} className="reading-title outline-none">{task.title}</h2>
        </div>
        <Button asChild variant="outline" className="mt-[calc((var(--reading-title-size)*var(--reading-title-leading)-2rem)/2)] shrink-0">
          <a href={taskEditPath(courseId, task.id)} className="no-underline">
            <Pencil />
            수정
          </a>
        </Button>
      </header>

      <div className="px-6 py-8">
        {task.content.trim() ? (
          <MarkdownView source={task.content} />
        ) : (
          <p className="text-muted-foreground">아직 내용이 없어요. 수정을 눌러 내용을 써 보세요.</p>
        )}
      </div>
    </article>
  )
}

// 목차를 불러오는 동안: 머리(제목)와 본문 몇 줄 자리
export function TaskViewSkeleton() {
  return (
    <div aria-busy="true" aria-label="태스크 불러오는 중">
      <div className="border-b px-6 py-5">
        <div className="reading-title"><SkeletonText className="w-1/2" /></div>
      </div>
      <div className="flex flex-col gap-3 px-6 py-8">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}
