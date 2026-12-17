import type { CourseDetail } from '../../../../shared/models/index.ts'
import { ChevronRight, Lock } from 'lucide-react'
import { SkeletonText } from '../../../common/components/index.ts'
import { learnTaskPath, loginPath } from '../../utils/index.ts'

type Steps = CourseDetail['steps']

const panel = 'overflow-hidden rounded-xl border bg-card text-card-foreground'
const stepHead = 'flex items-baseline gap-3 border-b bg-secondary/50 px-5 py-4'
const taskRow = 'flex items-baseline gap-4 px-5 py-3.5'

// 코스의 목차: 스텝마다 상자 하나, 안에 태스크를 순서대로. 스텝·태스크는 순서대로 듣는 것이라 번호(1, 1.1 …)를 붙인다.
// 태스크 한 줄이 통째로 그 태스크 화면으로 가는 링크다. 태스크는 수강 승인된 수강생만 보므로 access에 따라 달라진다.
//   'login'  로그인하지 않음 → 로그인 화면으로 보내고, 로그인한 뒤 그 태스크로 돌아온다
//   'locked' 로그인했지만 승인 전(신청 안 함·대기·반려) → 링크 없이 자물쇠만 보여준다
//   'open'·undefined(확인 중) → 태스크로 보낸다(태스크 화면이 다시 확인한다)
export type TaskAccess = 'login' | 'locked' | 'open'
export function CourseStepList({ courseId, steps, access }: { courseId: string; steps: Steps; access?: TaskAccess }) {
  if (steps.length === 0) return <p className="text-muted-foreground">아직 준비된 스텝이 없어요.</p>

  return (
    <ol aria-label="스텝 목록" className="flex flex-col gap-5">
      {steps.map((step, i) => (
        <li key={step.id} className={panel}>
          <section aria-labelledby={`step-${step.id}`}>
            <div className={stepHead}>
              <span className="shrink-0 text-sm font-semibold text-accent-foreground">스텝 {i + 1}</span>
              <h2 id={`step-${step.id}`} className="min-w-0 flex-1 text-lg leading-snug font-bold">{step.title}</h2>
              <span className="shrink-0 text-sm text-muted-foreground">태스크 {step.tasks.length}개</span>
            </div>
            {step.tasks.length === 0 ? (
              <p className={`${taskRow} text-muted-foreground`}>아직 태스크가 없어요.</p>
            ) : (
              <ol className="divide-y">
                {step.tasks.map((task, j) => (
                  <li key={task.id}>
                    {access === 'locked' ? (
                      <div className={`${taskRow} text-muted-foreground`}>
                        <span className="w-8 shrink-0 text-sm tabular-nums">{i + 1}.{j + 1}</span>
                        <span className="min-w-0 flex-1">{task.title}</span>
                        <Lock aria-label="수강 승인 후 열림" className="size-4 shrink-0 self-center" />
                      </div>
                    ) : (
                    <a
                      href={access === 'login' ? loginPath(learnTaskPath(courseId, task.id)) : learnTaskPath(courseId, task.id)}
                      className={`${taskRow} group text-foreground no-underline transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-none`}
                    >
                      <span className="w-8 shrink-0 text-sm text-muted-foreground tabular-nums">{i + 1}.{j + 1}</span>
                      <span className="min-w-0 flex-1">{task.title}</span>
                      <ChevronRight aria-hidden="true" className="size-4 shrink-0 self-center text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </a>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </li>
      ))}
    </ol>
  )
}

// 불러오는 동안: 스텝 상자 두 개
export function CourseStepListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      {[3, 2].map((rows, i) => (
        <div key={i} className={panel}>
          <div className={`${stepHead} text-lg leading-snug`}><SkeletonText className="w-48" /></div>
          <div className="divide-y">
            {Array.from({ length: rows }, (_, j) => (
              <div key={j} className={taskRow}><SkeletonText className={j % 2 ? 'w-40' : 'w-56'} /></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
