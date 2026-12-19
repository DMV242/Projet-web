import { map } from 'lodash-es'
import type { Conversation } from './conversation.ts'
import { exampleAnswers } from './exampleAnswers.ts'

// One example per period of the list: today, yesterday, this week.
const DAYS_BETWEEN_EXAMPLES = 1

export const getExampleConversations = (now: Date): Conversation[] =>
  map(exampleAnswers, ({ question, text, sources }, index) => {
    const date = new Date(now)
    date.setDate(date.getDate() - index * DAYS_BETWEEN_EXAMPLES)

    return {
      id: `exemple-${index + 1}`,
      title: question,
      updated_at: date.toISOString(),
      exchanges: [
        {
          id: `exemple-${index + 1}-1`,
          question,
          answer: text,
          sources,
          status: 'done',
        },
      ],
    }
  })
