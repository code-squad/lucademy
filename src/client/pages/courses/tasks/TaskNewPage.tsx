import { tasksApi } from '@/api/index.ts'
import { ContentFormView } from '@/components/index.ts'

// /courses/:courseId/steps/:stepId/tasks/new — 스텝의 태스크 맨 끝에 추가한다
export function TaskNewPage({ courseId, stepId }: { courseId: string; stepId: string }) {
  return (
    <ContentFormView
      courseId={courseId}
      heading="태스크 추가"
      label="스텝"
      submitLabel="추가"
      find={(steps) => {
        const i = steps.findIndex((s) => s.id === stepId)
        if (i === -1) return undefined
        const step = steps[i]
        return {
          description: `${i + 1} ${step.title}의 ${i + 1}.${step.tasks.length + 1}번 태스크로 추가돼요.`,
          title: '',
          content: '',
        }
      }}
      onSave={({ title, content }) => tasksApi.create(stepId, { title, content })}
    />
  )
}
