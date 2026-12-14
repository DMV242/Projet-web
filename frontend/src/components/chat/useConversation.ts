import { last, map } from 'lodash-es'
import { useEffect, useRef, useState } from 'react'
import { streamAnswer } from '@/api/mocks/streamAnswer'
import {
  type Exchange,
  isRunning,
  receiveEvent,
  startExchange,
} from '@/lib/exchange'

/** The questions of the open conversation, and the answer being written. */
export function useConversation() {
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const controller = useRef<AbortController>(null)
  const lastExchange = last(exchanges)

  useEffect(() => () => controller.current?.abort(), [])

  const ask = async (question: string) => {
    controller.current = new AbortController()
    const { signal } = controller.current
    const exchange = startExchange(question)
    const update = (change: (current: Exchange) => Exchange) =>
      setExchanges((list) =>
        map(list, (item) => (item.id === exchange.id ? change(item) : item)),
      )

    setExchanges((list) => [...list, exchange])

    try {
      for await (const event of streamAnswer(question, signal)) {
        update((current) => receiveEvent(current, event))
      }
    } catch {
      const status = signal.aborted ? 'stopped' : 'failed'
      update((current) => ({ ...current, status }))
    }
  }

  return {
    exchanges,
    isAnswering: lastExchange !== undefined && isRunning(lastExchange),
    ask,
    stop: () => controller.current?.abort(),
  }
}
