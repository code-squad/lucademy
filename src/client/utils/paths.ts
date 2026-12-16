// 화면 주소를 만드는 함수. 주소 모양을 바꾸면 app/router.tsx도 같이 바꾼다.
// 관리자 화면은 모두 ADMIN_BASE 아래에 둔다(사용자 화면과 구분). 앞자리를 바꾸려면 이 값만 고치면 된다.
const e = encodeURIComponent

export const ADMIN_BASE = '/a'

export const adminHomePath = () => ADMIN_BASE
export const coursePath = (courseId: string) => `${ADMIN_BASE}?course=${e(courseId)}`
export const courseNewPath = () => `${ADMIN_BASE}/courses/new`
export const courseEditPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/edit`
export const stepNewPath = (courseId: string) => `${ADMIN_BASE}/courses/${e(courseId)}/steps/new`
export const stepEditPath = (courseId: string, stepId: string) =>
  `${ADMIN_BASE}/courses/${e(courseId)}/steps/${e(stepId)}/edit`
export const taskNewPath = (courseId: string, stepId: string) =>
  `${ADMIN_BASE}/courses/${e(courseId)}/steps/${e(stepId)}/tasks/new`
export const taskEditPath = (courseId: string, taskId: string) =>
  `${ADMIN_BASE}/courses/${e(courseId)}/tasks/${e(taskId)}/edit`
