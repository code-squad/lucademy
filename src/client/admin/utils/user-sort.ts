// 수강생 표 정렬
import type { User } from '../../../shared/models/index.ts'

export type UserSortKey = 'name' | 'loginId' | 'createdAt'
export interface UserSort {
  key: UserSortKey
  dir: 'asc' | 'desc'
}

/** 처음 열었을 때: 이름순 (가나다) */
export const DEFAULT_USER_SORT: UserSort = { key: 'name', dir: 'asc' }

// 숫자는 숫자로 비교한다: 학생2 < 학생10, student002 < student010
const collator = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' })

/**
 * 정렬한 새 배열을 돌려준다. 값이 같으면(한 번에 만든 계정은 만든 시각이 같다) 시트 순서로,
 * 내림차순이면 그 순서도 뒤집어서 오름차순과 정확히 반대가 되게 한다.
 */
export function sortUsers(users: User[], { key, dir }: UserSort): User[] {
  const sign = dir === 'asc' ? 1 : -1
  return users
    .map((user, index) => ({ user, index }))
    .sort((a, b) => {
      const primary = key === 'createdAt'
        ? a.user.createdAt.localeCompare(b.user.createdAt)
        : collator.compare(a.user[key], b.user[key])
      return sign * (primary || a.index - b.index)
    })
    .map(({ user }) => user)
}

/** 머리를 눌렀을 때 다음 정렬: 같은 칸이면 방향을 뒤집고, 다른 칸이면 오름차순부터 */
export function nextUserSort(current: UserSort, key: UserSortKey): UserSort {
  return current.key === key ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
}
