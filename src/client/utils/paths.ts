// 화면 주소를 만드는 함수. 주소 모양을 바꾸면 app/router.tsx도 같이 바꾼다.
const e = encodeURIComponent

export const coursePath = (courseId: string) => `/?course=${e(courseId)}`
export const stepEditPath = (courseId: string, stepId: string) => `/courses/${e(courseId)}/steps/${e(stepId)}/edit`
export const taskEditPath = (courseId: string, taskId: string) => `/courses/${e(courseId)}/tasks/${e(taskId)}/edit`
