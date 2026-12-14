import { uniqueId } from 'lodash-es'
import type { AnswerEvent, Source } from '../api/mocks/answerEvent.ts'

/** One question and its answer. */
export interface Exchange {
  id: string
  question: string
  answer: string
  sources: Source[]
  status: 'searching' | 'writing' | 'done' | 'stopped' | 'failed'
}

export const startExchange = (question: string): Exchange => ({
  id: uniqueId('exchange-'),
  question,
  answer: '',
  sources: [],
  status: 'searching',
})

export const receiveEvent = (
  exchange: Exchange,
  event: AnswerEvent,
): Exchange =>
  event.type === 'text'
    ? { ...exchange, answer: exchange.answer + event.text, status: 'writing' }
    : { ...exchange, sources: event.sources, status: 'done' }

export const isRunning = ({ status }: Exchange) =>
  status === 'searching' || status === 'writing'
