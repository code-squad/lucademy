import { Copy, Download, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { UserCreate } from '../../../../shared/models/index.ts'
import { Button } from '@/common/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/common/components/ui/table'
import { cn } from '@/common/lib/utils'
import { rosterCsv, rosterTsv } from '../../utils/index.ts'
import { Panel } from '../../../common/components/layout/Panel.tsx'

const head = 'h-10 bg-muted text-[13px] font-medium text-muted-foreground'

// 만든 계정(또는 비밀번호를 새로 정한 계정)과 그 비밀번호. title로 무엇을 했는지 알린다.
// 비밀번호는 시트에 해시로만 남아 이 화면을 떠나면 다시 볼 수 없으므로
// CSV로 내려받거나 복사하기 전에 떠나려 하면 브라우저가 한 번 묻는다.
export function UserBulkResult({ users, doneHref, title = `${users.length}명의 계정을 만들었어요.` }: {
  users: UserCreate[]
  doneHref: string
  title?: string
}) {
  const [kept, setKept] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (kept) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [kept])

  function download() {
    const url = URL.createObjectURL(new Blob([rosterCsv(users)], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `lucademy-수강생-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setKept(true)
  }

  async function copy() {
    await navigator.clipboard.writeText(rosterTsv(users))
    setCopied(true)
    setKept(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="status" className="flex gap-3 rounded-xl border border-accent-foreground/20 bg-accent p-5 text-accent-foreground [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0">
        <TriangleAlert aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{title}</p>
          <p className="text-sm">비밀번호는 지금 이 화면에서만 볼 수 있어요. CSV로 내려받거나 복사해서 학생들에게 나눠 주세요.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={download}>
          <Download />
          CSV 내려받기
        </Button>
        <Button variant="outline" onClick={copy}>
          <Copy />
          {copied ? '복사했어요' : '표 복사'}
        </Button>
        <Button asChild variant="ghost" className={cn(!kept && 'text-muted-foreground')}>
          <a href={doneHref} className="no-underline">수강생 목록으로</a>
        </Button>
      </div>

      <Panel aria-label="만든 계정">
        <Table className="text-sm">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={cn(head, 'w-[36%] pl-5')}>이름</TableHead>
              <TableHead className={cn(head, 'w-[34%]')}>아이디</TableHead>
              <TableHead className={cn(head, 'pr-5')}>비밀번호</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.loginId}>
                <TableCell className="pl-5 font-semibold">{u.name}</TableCell>
                <TableCell><code className="text-[13px]">{u.loginId}</code></TableCell>
                <TableCell className="pr-5"><code className="text-[13px]">{u.password}</code></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </div>
  )
}
