import {
  closestCenter, DndContext, type DragEndEvent, KeyboardSensor, type Modifier, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { GripVertical } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/common/components/ui/button'
import { cn } from '@/common/lib/utils'

const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 })

// 끌어다 놓아 순서를 바꾸는 세로 목록. 항목은 SortableItem으로 감싼다.
// 목록 안에 또 목록을 넣을 수 있고, 항목은 자기 목록 안에서만 움직인다.
export function SortableList({ ids, onMove, children }: {
  ids: string[]
  onMove: (from: number, to: number) => void
  children: ReactNode
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const position = (id: string | number) => ids.indexOf(String(id)) + 1

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) onMove(position(active.id) - 1, position(over.id) - 1)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[verticalOnly]}
      onDragEnd={handleDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: '스페이스로 잡고 위아래 화살표로 옮긴 뒤 다시 스페이스로 놓습니다. Esc를 누르면 취소합니다.',
        },
        announcements: {
          onDragStart: ({ active }) => `${position(active.id)}번째 항목을 잡았습니다.`,
          onDragOver: ({ over }) => (over ? `${position(over.id)}번째 자리입니다.` : undefined),
          onDragEnd: ({ over }) => (over ? `${position(over.id)}번째 자리에 놓았습니다.` : '원래 자리에 놓았습니다.'),
          onDragCancel: () => '이동을 취소했습니다.',
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>{children}</SortableContext>
    </DndContext>
  )
}

// 목록의 한 항목(li). children이 받는 handle을 원하는 자리에 놓으면 그 손잡이로 끌 수 있다.
export function SortableItem({ id, name, disabled, className, children }: {
  id: string
  name: string
  disabled?: boolean
  className?: string
  children: (handle: ReactNode) => ReactNode
}) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id, disabled })

  const handle = (
    <Button
      ref={setActivatorNodeRef}
      type="button"
      variant="ghost"
      size="icon-sm"
      {...attributes}
      {...listeners}
      aria-label={`${name} 순서 옮기기`}
      className="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
    >
      <GripVertical />
    </Button>
  )

  return (
    <li
      ref={setNodeRef}
      style={{ transform: transform ? `translate3d(0, ${transform.y}px, 0)` : undefined, transition }}
      className={cn(className, isDragging && 'relative z-10 rounded-lg bg-card shadow-md')}
    >
      {children(handle)}
    </li>
  )
}
