import type { CourseStatus } from '../../../../shared/models/index.ts'
import { Badge } from '@/common/components/ui/badge'
import { statusLabel } from '../../constants/index.ts'

// 공개 = 채운 배지, 초안 = 점선 배지
export function StatusBadge({ status }: { status: CourseStatus }) {
  if (status === 'published') return <Badge>{statusLabel[status]}</Badge>
  return (
    <Badge variant="outline" className="border-dashed border-muted-foreground text-muted-foreground">
      {statusLabel[status]}
    </Badge>
  )
}
