import { tasksApi } from '@/api/index.ts'
import { ContentEditView } from '@/components/index.ts'

// /courses/:courseId/tasks/:taskId/edit
export function TaskEditPage({ courseId, taskId }: { courseId: string; taskId: string }) {
  return (
    <ContentEditView
      courseId={courseId}
      label="태스크"
      find={(steps) => {
        for (const [i, step] of steps.entries()) {
          const j = step.tasks.findIndex((t) => t.id === taskId)
          if (j !== -1) return { number: `${i + 1}.${j + 1}`, title: step.tasks[j].title, content: step.tasks[j].content }
        }
      }}
      onSave={({ title, content }) => tasksApi.update(taskId, { title, content })}
    />
  )
}
