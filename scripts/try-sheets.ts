// 시트 연결 확인용 스크립트: npm run try
// 1) 탭(courses/steps/tasks/notices/users)과 헤더를 만들고
// 2) 예시 코스 > 스텝 > 태스크를 하나씩 추가한 뒤
// 3) 시트에서 다시 읽어 출력한다.
import { setupSheets } from '../src/server/db/sheets.ts'
import { log } from '../src/server/utils/terminal.ts'
import {
  createCourse, createStep, createTask, listCourses, listSteps, listTasks,
} from '../src/server/repositories/index.ts'

log.title('시트 연결 확인')
log.progress('시트 준비 중...')
await setupSheets()
log.ok('시트 준비 완료')

const course = await createCourse({ title: '예시 코스', description: '시트 연결 테스트' })
const step = await createStep({ courseId: course.id, title: '1. 첫 스텝' })
await createTask({ stepId: step.id, title: '첫 태스크', content: '안녕하세요' })
log.ok('예시 데이터 추가 완료')

console.log('\n코스:', await listCourses())
console.log('\n스텝:', await listSteps(course.id))
console.log('\n태스크:', await listTasks(step.id))
