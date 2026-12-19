import { uniqueId } from 'lodash-es'
import { ApiError } from '../api/error.ts'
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
): Exchange => {
  switch (event.type) {
    case 'text':
      return {
        ...exchange,
        answer: exchange.answer + event.text,
        status: 'writing',
      }
    case 'sources':
      return { ...exchange, sources: event.sources, status: 'done' }
    case 'not_found':
      return { ...exchange, status: 'not_found' }
  }
}

/** Every technical reason has the same simple message: see AnswerOutcome. */
export function getFailure(
  error: unknown,
  isStopped: boolean,
): Exchange['status'] {
  if (isStopped) {
    return 'stopped'
  }

  return error instanceof ApiError && error.code === 'credits_exhausted'
    ? 'no_credits'
    : 'failed'
}

export const isRunning = ({ status }: Pick<Exchange, 'status'>) =>
  status === 'searching' || status === 'writing'
