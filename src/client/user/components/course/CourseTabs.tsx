import { cn } from '@/common/lib/utils'
import { KEEP_SCROLL } from '../../hooks/index.ts'
import { learnCoursePath, learnNoticesPath, learnSyllabusPath } from '../../utils/index.ts'

export type CourseTab = 'outline' | 'syllabus' | 'notices'

// 코스 화면의 탭: 목차 · 강의계획서 · 공지사항.
// 탭마다 주소가 따로 있어서(/courses/:id, /courses/:id/syllabus) 새로고침하거나 주소를 공유해도 같은 탭이 열린다.
// 탭을 바꿔도 페이지를 새로 불러오지 않고 스크롤도 그대로 둔다(코스 정보는 다시 받지 않고 아래 내용만 바뀐다).
// 강의계획서가 없는 코스는 그 탭을 보여주지 않는다. 공지사항은 게시판이라 비어 있어도 늘 보여준다.
export function CourseTabs({ courseId, current, hasSyllabus }: {
  courseId: string
  current: CourseTab
  hasSyllabus: boolean
}) {
  const tabs: { tab: CourseTab; label: string; href: string }[] = [
    { tab: 'outline', label: '목차', href: learnCoursePath(courseId) },
    ...(hasSyllabus || current === 'syllabus'
      ? [{ tab: 'syllabus' as const, label: '강의계획서', href: learnSyllabusPath(courseId) }]
      : []),
    { tab: 'notices', label: '공지사항', href: learnNoticesPath(courseId) },
  ]

  return (
    <nav aria-label="코스 메뉴" className="border-b">
      <ul className="-mb-px flex gap-6">
        {tabs.map(({ tab, label, href }) => (
          <li key={tab}>
            <a
              href={href}
              {...KEEP_SCROLL}
              aria-current={tab === current ? 'page' : undefined}
              className={cn(
                'block border-b-2 pb-3 text-[15px] font-semibold no-underline transition-colors',
                tab === current
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
