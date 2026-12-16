import { stepsApi } from '@/admin/api/index.ts'
import { ContentFormView } from '@/admin/components/index.ts'

// /courses/:courseId/steps/:stepId/edit
export function StepEditPage({ courseId, stepId }: { courseId: string; stepId: string }) {
  return (
    <ContentFormView
      courseId={courseId}
      heading="스텝 수정"
      label="스텝"
      find={(steps) => {
        const i = steps.findIndex((s) => s.id === stepId)
        return i === -1 ? undefined : { description: `${i + 1} ${steps[i].title}`, title: steps[i].title }
      }}
      onSave={({ title }) => stepsApi.update(stepId, { title })}
    />
  )
}
