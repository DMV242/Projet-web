import { filter, find, map } from 'lodash-es'
import { z } from 'zod'
import { isRunning } from '../../lib/exchange.ts'
import { type Conversation, conversationSchema } from './conversation.ts'
import { getExampleConversations } from './exampleConversations.ts'

// Lasts as long as the tab. Each user has their own conversations.
const getKey = (userId: number) => `nexora.mocks.conversations.${userId}`

const storedSchema = z
  .string()
  .transform((text) => JSON.parse(text))
  .pipe(z.array(conversationSchema))

// No answer goes on after a reload.
const stopAnswers = (conversation: Conversation): Conversation => ({
  ...conversation,
  exchanges: map(conversation.exchanges, (exchange) =>
    isRunning(exchange) ? { ...exchange, status: 'stopped' } : exchange,
  ),
})

export function readConversations(userId: number): Conversation[] {
  const stored = sessionStorage.getItem(getKey(userId))

  return stored === null
    ? getExampleConversations(new Date())
    : map(storedSchema.parse(stored), stopAnswers)
}

export const readConversation = (userId: number, id: string) =>
  find(readConversations(userId), { id })

export function saveConversation(userId: number, conversation: Conversation) {
  const others = filter(
    readConversations(userId),
    ({ id }) => id !== conversation.id,
  )

  sessionStorage.setItem(
    getKey(userId),
    JSON.stringify([conversation, ...others]),
  )
}
