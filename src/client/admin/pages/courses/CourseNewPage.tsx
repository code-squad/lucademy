import { coursesApi } from '@/admin/api/index.ts'
import { BackLink, CourseForm, PageHeader, Panel } from '@/admin/components/index.ts'
import { adminHomePath, coursePath } from '@/admin/utils/index.ts'

// /courses/new — 만들면 콘텐츠 화면으로 돌아가 새 코스를 선택해 둔다(오른쪽에 빈 목차가 보인다)
export function CourseNewPage() {
  return (
    <>
      <BackLink href={adminHomePath()}>콘텐츠</BackLink>
      <PageHeader title="코스 만들기" description="새 코스는 목록 맨 끝에 추가돼요." />
      <Panel aria-label="코스 만들기" className="max-w-2xl p-6">
        <CourseForm
          submitLabel="만들기"
          cancelHref={adminHomePath()}
          onSave={async (values) => {
            const course = await coursesApi.create(values)
            window.location.assign(coursePath(course.id))
          }}
        />
      </Panel>
    </>
  )
}
