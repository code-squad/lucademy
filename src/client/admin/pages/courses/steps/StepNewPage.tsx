import { stepsApi } from '@/admin/api/index.ts'
import { ContentFormView } from '@/admin/components/index.ts'

// /courses/:courseId/steps/new — 목차 맨 끝에 스텝을 추가한다
export function StepNewPage({ courseId }: { courseId: string }) {
  return (
    <ContentFormView
      courseId={courseId}
      heading="스텝 추가"
      label="코스"
      submitLabel="추가"
      find={(steps) => ({ description: `${steps.length + 1}번 스텝으로 목차 맨 끝에 추가돼요.`, title: '' })}
      onSave={({ title }) => stepsApi.create(courseId, { title })}
    />
  )
}
