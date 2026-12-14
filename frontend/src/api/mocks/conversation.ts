import { z } from 'zod'
import { sourceSchema } from './answerEvent.ts'

/** One question and its answer. */
const exchangeSchema = z.object({
  id: z.string(),
  question: z.string(),
  answer: z.string(),
  sources: z.array(sourceSchema),
  status: z.enum([
    'searching',
    'writing',
    'done',
    'stopped',
    'not_found',
    'failed',
    'no_credits',
  ]),
})

export const conversationSchema = z.object({
  id: z.string(),
  // The first question.
  title: z.string(),
  updated_at: z.iso.datetime(),
  exchanges: z.array(exchangeSchema),
})

export type Exchange = z.infer<typeof exchangeSchema>
export type Conversation = z.infer<typeof conversationSchema>
export type ConversationSummary = Omit<Conversation, 'exchanges'>
