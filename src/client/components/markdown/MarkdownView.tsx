import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

// 마크다운 글을 화면용으로 바꿔 보여준다. 표·체크리스트·취소선 같은 GFM 문법도 된다.
// 글 안의 HTML 태그는 실행하지 않고 글자로 둔다(react-markdown 기본값). 색은 global.css의 .markdown이 정한다.
export function MarkdownView({ source, className }: { source: string; className?: string }) {
  return (
    <div
      className={cn(
        'prose markdown max-w-none prose-h1:text-xl prose-h2:text-lg prose-h3:text-base prose-code:rounded-sm prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none prose-pre:border',
        className,
      )}
    >
      <Markdown remarkPlugins={[remarkGfm]}>{source}</Markdown>
    </div>
  )
}
