import { includes } from 'lodash-es'
import { ApiError } from '../error.ts'
import { httpStatus } from '../httpStatus.ts'
import type { AnswerEvent } from './answerEvent.ts'
import { readBalance, saveBalance } from './creditStore.ts'
import { DEFAULT_PACE, streamAnswer } from './streamAnswer.ts'

// Questions that fail once: "Réessayer" then gets an answer.
const failedQuestions = new Set<string>()

/**
 * Asks a question in the name of a company, and takes one credit for the
 * answer. Words that show the other cases: see README.md.
 */
export async function* askAssistant(
  organizationId: number,
  question: string,
  signal: AbortSignal,
  pace = DEFAULT_PACE,
): AsyncGenerator<AnswerEvent> {
  if (includes(question, 'épuiser')) {
    saveBalance(organizationId, 0)
  }

  const balance = readBalance(organizationId)

  if (balance === 0) {
    throw new ApiError(httpStatus.paymentRequired, {
      message: 'No credits left.',
      code: 'credits_exhausted',
    })
  }

  if (includes(question, 'panne') && !failedQuestions.has(question)) {
    failedQuestions.add(question)
    throw new ApiError(httpStatus.badGateway, undefined)
  }

  let hasText = false

  try {
    for await (const event of streamAnswer(question, signal, pace)) {
      hasText ||= event.type === 'text'
      yield event
    }
  } catch (error) {
    // Stopped by the user: the text already written has a cost.
    if (signal.aborted && hasText) {
      saveBalance(organizationId, balance - 1)
    }
    throw error
  }

  if (hasText) {
    saveBalance(organizationId, balance - 1)
  }
}
