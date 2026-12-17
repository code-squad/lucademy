export type CourseStatus = 'draft' | 'published'

export interface Course {
  id: string
  title: string
  description: string
  status: CourseStatus
  order: number
  createdAt: string
  /** 강의계획서(마크다운). 없으면 '' */
  syllabus: string
}

/** 코스 정보 수정 요청에 담을 수 있는 값. 넣은 것만 바뀐다. */
export type CourseUpdate = Partial<Pick<Course, 'title' | 'description' | 'status' | 'syllabus'>>

/** 강의계획서 최대 길이. 구글 시트 한 칸에 들어가는 글자 수(50,000)보다 조금 작게 둔다. */
export const SYLLABUS_MAX_LENGTH = 45_000

/**
 * 사용자 화면의 코스 목록에 보여줄 값. 공개(published) 코스만, 관리용 값(상태·순서)은 뺀다.
 * 스텝·태스크 수는 목록에서 코스 크기를 짐작하게 해 준다.
 */
export interface CourseSummary {
  id: string
  title: string
  description: string
  stepCount: number
  taskCount: number
}

/**
 * 수강생이 보는 코스 한 개: 코스 정보 + 강의계획서 + 목차(스텝과 태스크 제목).
 * 태스크 본문은 담지 않는다(목차에는 필요 없고, 태스크 화면에서 따로 받는다).
 * 강의계획서는 코스마다 하나뿐이라 함께 보낸다(목차·강의계획서 탭을 오갈 때 다시 받지 않게).
 */
export interface CourseDetail {
  course: CourseSummary
  /** 강의계획서(마크다운). 없으면 '' */
  syllabus: string
  steps: { id: string; title: string; tasks: { id: string; title: string }[] }[]
}

/** 목차 안에서 태스크 하나를 가리키는 값 (이전·다음 태스크 링크용) */
export interface TaskRef {
  id: string
  title: string
}

/**
 * 수강생이 보는 태스크 하나: 본문과, 목차 안에서의 위치(몇 번째 스텝의 몇 번째 태스크인지), 이전·다음 태스크.
 * 이전·다음은 스텝을 넘어 이어진다(스텝 1의 마지막 다음 = 스텝 2의 첫 태스크).
 */
export interface TaskDetail {
  course: { id: string; title: string }
  step: { id: string; title: string; number: number }
  task: { id: string; title: string; content: string; number: string }
  prev: TaskRef | null
  next: TaskRef | null
}
