import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/common/lib/utils'

// 마크다운 글을 읽기 좋은 모양으로 보여준다(태스크 내용 패널, 편집 화면 미리보기).
// 크기·줄 간격·간격은 velog 글 본문을 따르고 global.css의 .markdown과 --reading-* 변수가 정한다. 글꼴은 화면 전체와 같다.
// 표·체크리스트·취소선 같은 GFM 문법도 된다. 글 안의 HTML 태그는 실행하지 않고 글자로 둔다(react-markdown 기본값).
export function MarkdownView({ source, className }: { source: string; className?: string }) {
  return (
    <div className={cn('markdown', className)}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          // 넓은 표는 본문 밖으로 넘치지 않고 표만 옆으로 밀어 본다
          table: ({ node: _node, ...props }) => <div className="table-wrap"><table {...props} /></div>,
        }}
      >
        {source}
      </Markdown>
    </div>
  )
}
