import { useState } from 'react'
import { noticesApi } from '@/admin/api/index.ts'
import { BackLink, NoticeForm, PageHeader, Panel } from '@/admin/components/index.ts'
import { noticesPath } from '@/admin/utils/index.ts'
import { Button } from '@/common/components/ui/button'
import { Skeleton } from '@/common/components/ui/skeleton'
import { useAsync } from '@/common/hooks/index.ts'
import { formatDate } from '@/common/utils/index.ts'

// /courses/:courseId/notices/:noticeId/edit — 공지 수정·삭제. 저장·삭제·취소하면 공지 목록으로 돌아간다.
export function NoticeEditPage({ courseId, noticeId }: { courseId: string; noticeId: string }) {
  const { data: notice, error, loading } = useAsync(() => noticesApi.get(noticeId), [noticeId])
  const back = noticesPath(courseId)
  // 다른 코스의 공지 주소로 들어온 경우도 '없는 공지'로 본다
  const found = notice && notice.courseId === courseId ? notice : null

  return (
    <>
      <BackLink href={back}>공지사항</BackLink>
      <PageHeader
        title="공지 수정"
        description={found && `${formatDate(found.createdAt)}에 올림${found.updatedAt !== found.createdAt ? `, ${formatDate(found.updatedAt)}에 고침` : ''}`}
        loading={loading}
      />

      {error && <p className="text-destructive">공지를 불러오지 못했어요. ({error})</p>}
      {notice && !found && <p className="text-destructive">공지를 찾을 수 없어요. 공지 목록에서 다시 골라 주세요.</p>}
      {loading && (
        <Panel aria-busy="true" aria-label="불러오는 중" className="max-w-4xl p-6">
          <Skeleton className="h-64 w-full" />
        </Panel>
      )}
      {found && (
        <Panel aria-label="공지 수정" className="max-w-4xl p-6 lg:has-data-split:max-w-7xl">
          <NoticeForm
            initial={{ title: found.title, content: found.content, pinned: found.pinned }}
            cancelHref={back}
            onSave={async (values) => {
              await noticesApi.update(noticeId, values)
              window.location.assign(back)
            }}
            extraActions={<DeleteNotice onDelete={async () => {
              await noticesApi.remove(noticeId)
              window.location.assign(back)
            }} />}
          />
        </Panel>
      )}
    </>
  )
}

// 삭제는 한 번 더 묻는다: '삭제' → '정말 삭제할까요? [삭제] [취소]' (수강생 삭제와 같은 방식)
function DeleteNotice({ onDelete }: { onDelete: () => Promise<void> }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!asking) {
    return <Button type="button" variant="ghost" className="text-destructive" onClick={() => setAsking(true)}>삭제</Button>
  }
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-destructive">{error ? `삭제하지 못했어요. (${error})` : '공지를 지울까요? 되돌릴 수 없어요.'}</span>
      <Button
        type="button"
        variant="destructive"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setError(null)
          try { await onDelete() } catch (err) { setError((err as Error).message); setBusy(false) }
        }}
      >
        {busy ? '지우는 중...' : '삭제'}
      </Button>
      <Button type="button" variant="outline" disabled={busy} onClick={() => { setAsking(false); setError(null) }}>취소</Button>
    </div>
  )
}
