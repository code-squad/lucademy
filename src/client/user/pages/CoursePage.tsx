import { useEffect } from 'react'
import type { Viewer } from '../UserApp.tsx'
import { catalogApi } from '../api/index.ts'
import { BackLink, PageHeader } from '../components/index.ts'
import { useAsync } from '../../common/hooks/index.ts'
import { homePath, loginPath } from '../utils/index.ts'

// /courses/:courseId — 코스 학습 화면. 로그인한 수강생만 본다(아니면 로그인 화면으로 보내고, 로그인한 뒤 여기로 돌아온다).
// 아직 학습 화면은 없다: 코스 제목과 준비 중 안내만 보여준다.
export function CoursePage({ courseId, viewer }: { courseId: string; viewer: Viewer }) {
  const { data: courses, error } = useAsync(catalogApi.list, [])
  const course = courses?.find((c) => c.id === courseId)

  useEffect(() => {
    if (viewer === null) window.location.replace(loginPath(window.location.pathname))
  }, [viewer])

  if (!viewer) return null
  if (error) return <p className="text-destructive">코스를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요. ({error})</p>
  if (courses && !course) {
    return <PageHeader title="없는 코스예요" description={<>공개가 끝났거나 주소가 틀렸어요. <a href={homePath()} className="text-primary">코스 목록</a>에서 다시 골라 주세요.</>} />
  }

  return (
    <>
      <BackLink href={homePath()}>코스 목록</BackLink>
      <PageHeader title={course?.title ?? ' '} loading={!course} description={course?.description || undefined} />
      {course && <p className="text-muted-foreground">학습 화면은 곧 열려요. 조금만 기다려 주세요.</p>}
    </>
  )
}
