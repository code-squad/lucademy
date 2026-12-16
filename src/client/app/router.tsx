// 주소(pathname)를 보고 어떤 화면을 보여줄지 고른다. 새 페이지는 여기에 추가한다.
// pages/ 폴더는 주소와 같은 모양으로 둔다.
//   /                                      → pages/CourseListPage
//   /courses/:courseId                     → pages/courses/CourseDetailPage
//   /courses/:courseId/steps/:stepId/edit  → pages/courses/steps/StepEditPage
//   /courses/:courseId/tasks/:taskId/edit  → pages/courses/tasks/TaskEditPage
import { CourseListPage } from '../pages/CourseListPage.tsx'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'
import { CourseDetailPage } from '../pages/courses/CourseDetailPage.tsx'
import { StepEditPage } from '../pages/courses/steps/StepEditPage.tsx'
import { TaskEditPage } from '../pages/courses/tasks/TaskEditPage.tsx'

export function route(pathname: string) {
  if (pathname === '/') return <CourseListPage />

  const course = pathname.match(/^\/courses\/([^/]+)\/?$/)
  if (course) return <CourseDetailPage id={decodeURIComponent(course[1])} />

  const step = pathname.match(/^\/courses\/([^/]+)\/steps\/([^/]+)\/edit\/?$/)
  if (step) return <StepEditPage courseId={decodeURIComponent(step[1])} stepId={decodeURIComponent(step[2])} />

  const task = pathname.match(/^\/courses\/([^/]+)\/tasks\/([^/]+)\/edit\/?$/)
  if (task) return <TaskEditPage courseId={decodeURIComponent(task[1])} taskId={decodeURIComponent(task[2])} />

  return <NotFoundPage />
}
