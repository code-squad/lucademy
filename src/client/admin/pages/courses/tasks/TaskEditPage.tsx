import { tasksApi } from '@/admin/api/index.ts'
import { ContentFormView } from '@/admin/components/index.ts'
import { taskPath } from '@/admin/utils/index.ts'

// /courses/:courseId/tasks/:taskId/edit — 저장·취소하면 그 태스크를 연 콘텐츠 화면으로 돌아간다
export function TaskEditPage({ courseId, taskId }: { courseId: string; taskId: string }) {
  return (
    <ContentFormView
      courseId={courseId}
      heading="태스크 수정"
      label="태스크"
      backHref={taskPath(courseId, taskId)}
      backLabel="태스크"
      find={(steps) => {
        for (const [i, step] of steps.entries()) {
          const j = step.tasks.findIndex((t) => t.id === taskId)
          if (j !== -1) {
            const task = step.tasks[j]
            return { description: `${i + 1}.${j + 1} ${task.title}`, title: task.title, content: task.content }
          }
        }
      }}
      onSave={({ title, content }) => tasksApi.update(taskId, { title, content })}
    />
  )
}
