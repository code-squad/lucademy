import type { Course } from '../../../shared/models/index.ts'
import { statusLabel } from '../constants/index.ts'

export type CourseSortKey = 'title' | 'status' | 'createdAt'
export type SortDirection = 'asc' | 'desc'
export interface CourseSort { key: CourseSortKey; direction: SortDirection }

const collator = new Intl.Collator('ko', { numeric: true })

// 오름차순 기준 비교. 상태는 화면에 보이는 글자(공개·초안) 순서로 정렬한다.
const compare: Record<CourseSortKey, (a: Course, b: Course) => number> = {
  title: (a, b) => collator.compare(a.title, b.title),
  status: (a, b) => collator.compare(statusLabel[a.status], statusLabel[b.status]),
  createdAt: (a, b) => a.createdAt.localeCompare(b.createdAt), // ISO 문자열이라 글자 순서 = 시간 순서
}

/**
 * 코스를 정렬한 새 배열을 돌려준다. sort가 없으면 원래(시트) 순서 그대로.
 * 만든 날이 비어 있는 코스는 방향과 상관없이 맨 뒤에 둔다. 값이 같으면 원래 순서를 지킨다.
 */
export function sortCourses(courses: Course[], sort: CourseSort | null): Course[] {
  if (!sort) return courses
  const sign = sort.direction === 'asc' ? 1 : -1
  return courses.toSorted((a, b) => {
    if (sort.key === 'createdAt' && !a.createdAt !== !b.createdAt) return a.createdAt ? -1 : 1
    return sign * compare[sort.key](a, b)
  })
}

/** 헤더를 누를 때마다: 오름차순 → 내림차순 → 정렬 해제. 다른 열을 누르면 그 열의 오름차순부터. */
export function nextCourseSort(current: CourseSort | null, key: CourseSortKey): CourseSort | null {
  if (current?.key !== key) return { key, direction: 'asc' }
  return current.direction === 'asc' ? { key, direction: 'desc' } : null
}
