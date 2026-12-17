import { cn } from '@/common/lib/utils'
import { learnCoursePath, learnSyllabusPath } from '../../utils/index.ts'

export type CourseTab = 'outline' | 'syllabus'

// 코스 화면의 탭: 목차 · 강의계획서 (나중에 공지사항도 여기에 붙인다).
// 탭마다 주소가 따로 있어서(/courses/:id, /courses/:id/syllabus) 새로고침하거나 주소를 공유해도 같은 탭이 열린다.
// 강의계획서가 없는 코스는 그 탭을 보여주지 않는다.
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
  ]

  return (
    <nav aria-label="코스 메뉴" className="border-b">
      <ul className="-mb-px flex gap-6">
        {tabs.map(({ tab, label, href }) => (
          <li key={tab}>
            <a
              href={href}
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
