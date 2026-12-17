import { Pin } from 'lucide-react'
import { Badge } from '@/common/components/ui/badge'

// 고정 공지 표시. 관리자·수강생 화면에서 같은 모양으로 쓴다.
export function PinnedBadge() {
  return (
    <Badge variant="secondary" className="shrink-0 gap-1">
      <Pin aria-hidden="true" />
      고정
    </Badge>
  )
}
