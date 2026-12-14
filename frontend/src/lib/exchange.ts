import { uniqueId } from 'lodash-es'
import type { AnswerEvent } from '../api/mocks/answerEvent.ts'
import type { Exchange } from '../api/mocks/conversation.ts'

export const startExchange = (question: string): Exchange => ({
  // The counter starts again after a reload, not the date.
  id: uniqueId(`exchange-${Date.now()}-`),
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

export const isRunning = ({ status }: Pick<Exchange, 'status'>) =>
  status === 'searching' || status === 'writing'
