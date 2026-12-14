import { map } from 'lodash-es'
import type { Exchange } from '@/api/mocks/conversation'
import { ExchangeItem } from '@/components/chat/ExchangeItem'
import { useFollowScroll } from '@/hooks/useFollowScroll'

interface ExchangeListProps {
  exchanges: Exchange[]
  // Missing when no question can be sent.
  onRetry?: (exchange: Exchange) => void
}

export function ExchangeList({ exchanges, onRetry }: ExchangeListProps) {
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
            <ExchangeItem
              key={exchange.id}
              exchange={exchange}
              onRetry={onRetry && (() => onRetry(exchange))}
            />
          ))}
        </ol>
      </div>
    </div>
  )
}
