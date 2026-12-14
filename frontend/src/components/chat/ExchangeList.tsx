import { map } from 'lodash-es'
import type { Exchange } from '@/api/mocks/conversation'
import { ExchangeItem } from '@/components/chat/ExchangeItem'
import { useFollowScroll } from '@/hooks/useFollowScroll'

interface ExchangeListProps {
  exchanges: Exchange[]
}

export function ExchangeList({ exchanges }: ExchangeListProps) {
  const { listRef, contentRef, onScroll } = useFollowScroll(exchanges.length)

  return (
    <div
      ref={listRef}
      onScroll={onScroll}
      className="min-h-0 flex-1 overflow-y-auto"
    >
      <div
        ref={contentRef}
        className="mx-auto w-full max-w-[820px] px-4 py-6 sm:px-7"
      >
        <ol className="flex flex-col gap-7">
          {map(exchanges, (exchange) => (
            <ExchangeItem key={exchange.id} exchange={exchange} />
          ))}
        </ol>
      </div>
    </div>
  )
}
