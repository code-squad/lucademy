import { Pencil } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'

// 줄 끝의 연필 버튼: 누르면 수정 페이지로 이동한다.
// 평소엔 숨겨 두고, 줄(group 클래스가 붙은 부모)에 마우스를 올리거나 키보드로 오면 보인다.
// 터치 화면에는 마우스 올리기가 없으니 항상 보인다. 숨어 있어도 자리는 차지해서 줄이 흔들리지 않는다.
// alwaysVisible이면(예: 선택한 줄) 마우스와 상관없이 항상 보인다.
export function EditLink({ href, label, alwaysVisible }: { href: string; label: string; alwaysVisible?: boolean }) {
  return (
    <Button
      asChild
      variant="ghost"
      size="icon-sm"
      className={cn(
        'shrink-0 text-muted-foreground',
        !alwaysVisible && 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100',
      )}
    >
      <a href={href} aria-label={label} title={label} onClick={(e) => e.stopPropagation()}>
        <Pencil />
      </a>
    </Button>
  )
}
