import { PageHeader } from '../components/index.ts'

// 없는 주소. 관리자·사용자 화면이 함께 쓰고, 돌아갈 곳은 각자 넘긴다.
export function NotFoundPage({ homeHref, homeLabel }: { homeHref: string; homeLabel: string }) {
  return (
    <PageHeader
      title="없는 페이지예요"
      description={<>주소를 다시 확인하거나 <a href={homeHref} className="text-primary">{homeLabel}</a>으로 돌아가세요.</>}
    />
  )
}
