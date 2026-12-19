import { useState } from 'react'
import { useLocation } from 'react-router'
import { isTabState } from '@/lib/tabState'

/** Whether a tab opened this page. Its filters change the address, not the answer. */
export function useIsTabChange() {
  const { pathname, state } = useLocation()
  const [page, setPage] = useState({ pathname, isTab: isTabState(state) })

  if (page.pathname !== pathname) {
    setPage({ pathname, isTab: isTabState(state) })
  }

  return page.isTab
}
