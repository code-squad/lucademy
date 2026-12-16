import { stepsApi } from '@/api/index.ts'
import { ContentEditView } from '@/components/index.ts'

// /courses/:courseId/steps/:stepId/edit
export function StepEditPage({ courseId, stepId }: { courseId: string; stepId: string }) {
  return (
    <ContentEditView
      courseId={courseId}
      label="스텝"
      find={(steps) => {
        const i = steps.findIndex((s) => s.id === stepId)
        return i === -1 ? undefined : { number: `${i + 1}`, title: steps[i].title }
      }}
      onSave={({ title }) => stepsApi.update(stepId, { title })}
    />
  )
}
