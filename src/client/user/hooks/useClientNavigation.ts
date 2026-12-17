import { useEffect, useState } from 'react'
import { isAdminPath } from '../../admin/utils/index.ts'

/** 이동해도 스크롤을 그대로 두는 링크에 붙이는 속성 (코스 화면의 탭처럼 같은 화면 안에서 내용만 바꿀 때) */
export const KEEP_SCROLL = { 'data-keep-scroll': '' } as const

/**
 * 사용자 화면 안에서는 페이지를 새로 불러오지 않고 주소만 바꿔 이동한다.
 * - 화면 안의 평범한 <a href> 클릭을 가로채 history.pushState로 주소를 바꾸고, 바뀐 pathname을 돌려준다.
 *   그래서 위쪽 띠·로그인 확인·코스 정보처럼 이미 불러온 것은 다시 불러오지 않고, 바뀐 부분만 다시 그린다.
 * - 뒤로·앞으로 가기(popstate)도 따라간다.
 * - 새 탭으로 열기(Ctrl·⌘·Shift·가운데 클릭), target이 있는 링크, 다른 사이트, 관리자 화면(/a...)은 브라우저에 맡긴다.
 * - 이동하면 맨 위로 스크롤한다. 링크에 KEEP_SCROLL을 붙이면 스크롤을 그대로 둔다.
 */
export function useClientNavigation(): string {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname)

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || !a.href || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const url = new URL(a.href)
      if (url.origin !== window.location.origin || isAdminPath(url.pathname)) return

      e.preventDefault()
      const to = url.pathname + url.search + url.hash
      if (to !== window.location.pathname + window.location.search + window.location.hash) {
        window.history.pushState(null, '', to)
        setPathname(url.pathname)
      }
      if (!a.hasAttribute('data-keep-scroll')) window.scrollTo(0, 0)
    }

    window.addEventListener('popstate', onPop)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [])

  return pathname
}
