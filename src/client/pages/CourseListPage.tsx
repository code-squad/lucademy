import { useState } from 'react'
import type { Course } from '../../shared/models/index.ts'
import { coursesApi } from '../api/index.ts'
import { CourseOutline, CourseOutlineSkeleton, CourseTable, CourseTableSkeleton, PageHeader, Panel } from '../components/index.ts'
import { useAsync } from '../hooks/index.ts'

// 선택한 코스는 주소의 ?course= 에 남긴다. 새로고침하거나 주소를 공유해도 같은 코스가 열린다.
const readSelected = () => new URLSearchParams(window.location.search).get('course') ?? undefined

export function CourseListPage() {
  const { data: courses, setData: setCourses, error, loading } = useAsync(coursesApi.list, [])
  const [selectedId, setSelectedId] = useState(readSelected)

  // 아무 코스도 고르지 않았거나 없는 코스면 첫 번째 코스를 보여준다.
  const selected = courses?.find((c) => c.id === selectedId) ?? courses?.[0]

  const select = (id: string) => {
    setSelectedId(id)
    window.history.replaceState(null, '', `?course=${encodeURIComponent(id)}`)
  }

  // 수정한 코스만 바꿔 끼워 표와 목차에 바로 반영한다.
  const replaceCourse = (saved: Course) =>
    setCourses((prev) => prev && prev.map((c) => (c.id === saved.id ? saved : c)))

  const description = `전체 코스 ${courses?.length ?? 0}개`

  return (
    <>
      <PageHeader title="콘텐츠" description={description} loading={loading} />

      <div className="flex flex-wrap items-start gap-6">
        <Panel aria-label="코스 목록" className="flex-[1_1_520px]">
          {error && <p className="p-5 text-destructive">코스를 불러오지 못했어요. ({error})</p>}
          {loading && <CourseTableSkeleton />}
          {courses?.length === 0 && (
            <p className="p-5 text-muted-foreground">아직 코스가 없어요. 시트의 courses 탭에 첫 코스를 추가해 보세요.</p>
          )}
          {courses && courses.length > 0 && (
            <CourseTable courses={courses} selectedId={selected?.id} onSelect={select} />
          )}
        </Panel>

        <Panel aria-label="선택한 코스" className="flex-[1_1_400px]">
          {loading && <CourseOutlineSkeleton />}
          {selected && <CourseOutline key={selected.id} course={selected} onSaved={replaceCourse} />}
          {courses && !selected && (
            <p className="p-6 text-muted-foreground">코스를 만들면 여기에 스텝과 태스크 목차가 보여요.</p>
          )}
        </Panel>
      </div>
    </>
  )
}
