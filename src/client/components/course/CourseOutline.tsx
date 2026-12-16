import type { Course } from '../../../shared/models/index.ts'
import { Skeleton } from '@/components/ui/skeleton'
import { SkeletonText } from '../common/SkeletonText.tsx'
import { coursesApi } from '../../api/index.ts'
import { useAsync } from '../../hooks/index.ts'

// 선택한 코스의 목차: 스텝 1, 2, 3 … 아래에 태스크 1.1, 1.2 …
// 번호와 세로선이 Lucademy 관리자 화면의 대표 모양이다.
export function CourseOutline({ course }: { course: Course }) {
  const { data: steps, error, loading } = useAsync(() => coursesApi.steps(course.id), [course.id])

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg leading-snug font-bold">{course.title}</h2>
          <span className="text-[13px] text-muted-foreground">
            {steps ? `스텝 ${steps.length}개, 태스크 ${steps.reduce((n, s) => n + s.tasks.length, 0)}개` : '목차'}
          </span>
        </div>
        <a
          href={`/courses/${course.id}`}
          className="shrink-0 rounded-lg border px-3 py-1.5 text-[13px] font-medium text-foreground no-underline hover:bg-muted"
        >
          코스 정보
        </a>
      </div>

      {error && <p className="text-destructive">목차를 불러오지 못했어요. ({error})</p>}
      {loading && <OutlineSkeleton />}
      {steps?.length === 0 && (
        <p className="text-muted-foreground">아직 스텝이 없어요. 시트의 steps 탭에 이 코스의 스텝을 추가해 보세요.</p>
      )}

      {steps && steps.length > 0 && (
        <ol className="flex flex-col gap-4.5">
          {steps.map((step, i) => (
            <li key={step.id} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-[13px] font-bold text-accent-foreground tabular-nums">
                  {i + 1}
                </span>
                <span className="flex-1 font-semibold">{step.title}</span>
                <span className="text-xs text-muted-foreground">태스크 {step.tasks.length}개</span>
              </div>
              {step.tasks.length > 0 && (
                <ol className="ml-3.25 flex flex-col border-l-2 border-accent pl-6.75">
                  {step.tasks.map((task, j) => (
                    <li key={task.id} className="flex items-center gap-3 py-1.5">
                      <span className="w-8 shrink-0 text-[13px] text-muted-foreground tabular-nums">
                        {i + 1}.{j + 1}
                      </span>
                      <span className="flex-1">{task.title}</span>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

// 코스 목록도 아직 없을 때: 제목 자리까지 스켈레톤
export function CourseOutlineSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-0.5">
        <div className="text-lg leading-snug"><SkeletonText className="w-1/2" /></div>
        <div className="text-[13px]"><SkeletonText className="w-1/4" /></div>
      </div>
      <OutlineSkeleton />
    </div>
  )
}

function OutlineSkeleton() {
  return (
    <div aria-label="목차 불러오는 중" className="flex flex-col gap-4.5">
      {[0, 1, 2].map((k) => (
        <div key={k} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-7 shrink-0 rounded-lg" />
            <Skeleton className="h-4 w-2/5" />
          </div>
          <div className="ml-3.25 flex flex-col gap-3 border-l-2 border-muted py-1.5 pl-6.75">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3.5 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  )
}
