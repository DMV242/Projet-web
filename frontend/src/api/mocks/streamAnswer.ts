import { find, includes } from 'lodash-es'
import { type AnswerEvent, answerEventSchema } from './answerEvent.ts'
import { defaultAnswer, exampleAnswers } from './exampleAnswers.ts'
import { wait } from './wait.ts'

export const DEFAULT_PACE = { search: 1200, word: 45 }

/** Answers a question word by word, like the API of the assistant will. */
export async function* streamAnswer(
  question: string,
  signal: AbortSignal,
  pace = DEFAULT_PACE,
): AsyncGenerator<AnswerEvent> {
  const { text, sources } = find(exampleAnswers, { question }) ?? defaultAnswer

  await wait(pace.search, signal)

  if (includes(question, 'congélateur')) {
    yield answerEventSchema.parse({ type: 'not_found' })
    return
  }

  // Each piece keeps its space, so that the pieces make the exact text.
  for (const word of text.split(/(?<= )/)) {
    yield answerEventSchema.parse({ type: 'text', text: word })
    await wait(pace.word, signal)
  }

  yield answerEventSchema.parse({ type: 'sources', sources })
}
