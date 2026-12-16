import { PageHeader } from '../components/index.ts'
import { adminHomePath } from '../utils/index.ts'

export function NotFoundPage() {
  return (
    <PageHeader
      title="없는 페이지예요"
      description={<>주소를 다시 확인하거나 <a href={adminHomePath()} className="text-primary">콘텐츠 목록</a>으로 돌아가세요.</>}
    />
  )
}
