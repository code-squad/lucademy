import { Check, TriangleAlert } from 'lucide-react'
import { type FormEvent, useMemo, useRef, useState } from 'react'
import { MAX_USERS_PER_REQUEST, type UserCreate } from '../../../../shared/models/index.ts'
import { Button } from '@/common/components/ui/button'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/common/components/ui/table'
import { Textarea } from '@/common/components/ui/textarea'
import { cn } from '@/common/lib/utils'
import { buildRoster, ID_PREFIX_PATTERN, parseRoster } from '../../utils/index.ts'
import { Panel } from '../../../common/components/layout/Panel.tsx'

const head = 'h-10 bg-muted text-[13px] font-medium text-muted-foreground'

// 수강생 여러 명 만들기: 명단을 붙여넣으면 아래에 미리보기가 바로 나오고, 문제가 없으면 한 번에 만든다.
// existingIds: 이미 있는 아이디(겹침 검사·자동 아이디에 쓴다). onSave가 저장을 맡고, 실패하면 오류를 던진다.
export function UserBulkForm({ existingIds, onSave, cancelHref }: {
  existingIds: Set<string> | null
  onSave: (users: UserCreate[]) => Promise<void>
  cancelHref: string
}) {
  const [text, setText] = useState('')
  const [prefix, setPrefix] = useState('student')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // 줄마다 만든 비밀번호를 기억해 둔다. 명단을 고쳐도 이미 보인 비밀번호가 바뀌지 않게.
  const passwords = useRef(new Map<number, string>())

  const rows = useMemo(
    () => buildRoster(parseRoster(text), {
      prefix: prefix.trim().toLowerCase(),
      existingIds: existingIds ?? new Set(),
      passwords: passwords.current,
    }),
    [text, prefix, existingIds],
  )
  const problems = rows.filter((r) => r.problem).length
  const tooMany = rows.length > MAX_USERS_PER_REQUEST
  const prefixInvalid = !ID_PREFIX_PATTERN.test(prefix.trim().toLowerCase())
  const canSave = !saving && existingIds !== null && rows.length > 0 && problems === 0 && !tooMany

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!canSave) return
    setSaving(true)
    setError(null)
    try {
      await onSave(rows.map(({ name, loginId, password }) => ({ name, loginId, password })))
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Panel aria-label="명단 입력" className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="roster">명단</Label>
          <Textarea
            id="roster"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            placeholder={'홍길동\n김철수, kimcs\n이영희, younghee'}
            aria-describedby="roster-hint"
            spellCheck={false}
            className="font-mono text-sm leading-6"
            autoFocus
          />
          <p id="roster-hint" className="text-[13px] text-muted-foreground">
            한 줄에 한 명씩 <b className="font-medium text-foreground">이름</b> 또는 <b className="font-medium text-foreground">이름, 아이디</b>로 적어요.
            엑셀·구글 시트에서 이름과 아이디 두 칸을 그대로 복사해 붙여넣어도 돼요. 한 번에 {MAX_USERS_PER_REQUEST}명까지 만들 수 있어요.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="id-prefix">아이디 앞부분</Label>
          <Input
            id="id-prefix"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            aria-invalid={prefixInvalid || undefined}
            aria-describedby="id-prefix-hint"
            spellCheck={false}
            autoCapitalize="none"
            className="max-w-60 font-mono"
          />
          <p id="id-prefix-hint" className={cn('text-[13px]', prefixInvalid ? 'text-destructive' : 'text-muted-foreground')}>
            {prefixInvalid
              ? '영문·숫자·점(.)·밑줄(_)·하이픈(-)으로 1~24자를 입력해 주세요.'
              : `아이디를 비운 줄은 ${prefix.trim().toLowerCase()}001, ${prefix.trim().toLowerCase()}002 …처럼 만들어요. 이미 있는 번호는 건너뛰어요.`}
          </p>
        </div>
      </Panel>

      <Panel aria-label="미리보기">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
          <h2 className="font-bold">미리보기</h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {rows.length === 0 ? '명단을 붙여넣으면 여기에 보여요.' : (
              <>
                {rows.length}명
                {problems > 0 && <span className="text-destructive"> · 확인 필요 {problems}명</span>}
                {tooMany && <span className="text-destructive"> · {MAX_USERS_PER_REQUEST}명을 넘었어요</span>}
              </>
            )}
          </p>
        </div>
        {rows.length > 0 && (
          <Table className="text-sm">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={cn(head, 'w-14 pl-5')}>줄</TableHead>
                <TableHead className={cn(head, 'w-[26%]')}>이름</TableHead>
                <TableHead className={cn(head, 'w-[26%]')}>아이디</TableHead>
                <TableHead className={cn(head, 'w-[20%]')}>처음 비밀번호</TableHead>
                <TableHead className={cn(head, 'pr-5')}>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.line} className={cn(r.problem && 'bg-destructive/5 hover:bg-destructive/10')}>
                  <TableCell className="pl-5 text-muted-foreground tabular-nums">{r.line}</TableCell>
                  <TableCell className="font-semibold whitespace-normal">{r.name || <span className="font-normal text-muted-foreground">(없음)</span>}</TableCell>
                  <TableCell>
                    <code className="text-[13px]">{r.loginId}</code>
                    {r.autoId && r.loginId && <span className="ml-1.5 text-xs text-muted-foreground">자동</span>}
                  </TableCell>
                  <TableCell><code className="text-[13px]">{r.password}</code></TableCell>
                  <TableCell className="pr-5 whitespace-normal">
                    {r.problem ? (
                      <span className="flex items-center gap-1 text-destructive [&>svg]:size-3.5 [&>svg]:shrink-0">
                        <TriangleAlert aria-hidden="true" />
                        {r.problem}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-muted-foreground [&>svg]:size-3.5">
                        <Check aria-hidden="true" />
                        만들 수 있어요
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>

      {error && <p role="alert" className="text-sm text-destructive">만들지 못했어요. ({error})</p>}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={!canSave}>
          {saving ? '만드는 중...' : rows.length > 0 ? `${rows.length}명 만들기` : '만들기'}
        </Button>
        <Button asChild variant="outline">
          <a href={cancelHref} className="no-underline">취소</a>
        </Button>
        {problems > 0 && <span className="text-[13px] text-muted-foreground">확인이 필요한 줄을 고치면 만들 수 있어요.</span>}
      </div>
    </form>
  )
}
