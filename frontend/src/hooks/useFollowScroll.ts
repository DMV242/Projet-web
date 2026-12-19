import { useEffect, useRef } from 'react'

// Distance from the bottom, in pixels, where the user still follows.
const BOTTOM_MARGIN = 80

/**
 * Keeps a growing list at the bottom, unless the user scrolls up to read.
 * A new item goes back to the bottom. `listRef` goes on the element that
 * scrolls, `contentRef` on its content.
 */
export function useFollowScroll(itemCount: number) {
  const listRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const isFollowing = useRef(true)

  useEffect(() => {
    if (itemCount > 0) {
      isFollowing.current = true
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
    }
  }, [itemCount])

  useEffect(() => {
    const list = listRef.current
    const content = contentRef.current

    if (!list || !content) {
      return
    }

    const observer = new ResizeObserver(() => {
      if (isFollowing.current) {
        list.scrollTop = list.scrollHeight
      }
    })
    observer.observe(content)

    return () => observer.disconnect()
  }, [])

  const onScroll = () => {
    const list = listRef.current

    if (list) {
      const distance = list.scrollHeight - list.scrollTop - list.clientHeight
      isFollowing.current = distance < BOTTOM_MARGIN
    }
  }

  return { listRef, contentRef, onScroll }
}
