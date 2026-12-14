import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { map, omit, reject } from 'lodash-es'
import { useNavigate } from 'react-router'
import type {
  Conversation,
  ConversationSummary,
  Exchange,
} from '@/api/mocks/conversation'
import { saveConversation } from '@/api/mocks/conversationStore'
import { streamAnswer } from '@/api/mocks/streamAnswer'
import {
  conversationsKey,
  getConversationKey,
} from '@/api/mocks/useConversations'
import { receiveEvent, startExchange } from '@/lib/exchange'
import { getConversationPath } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

// Out of the component: an answer goes on when the user opens another page.
const controllers = new Map<string, AbortController>()

/** Stops an answer. The text already received stays. */
export const stopAnswer = (exchangeId: string) =>
  controllers.get(exchangeId)?.abort()

function showConversation(client: QueryClient, conversation: Conversation) {
  client.setQueryData(getConversationKey(conversation.id), conversation)
  client.setQueryData<ConversationSummary[]>(
    conversationsKey,
    (list) =>
      list && [
        omit(conversation, 'exchanges'),
        ...reject(list, { id: conversation.id }),
      ],
  )
}

/** Asks a question in this conversation, or in a new one. */
export function useAsk(conversation: Conversation | undefined) {
  const client = useQueryClient()
  const navigate = useNavigate()
  const { id: userId } = useCurrentUser()

  return async (question: string) => {
    const exchange = startExchange(question)
    const { id, title, exchanges } = conversation ?? {
      id: exchange.id,
      title: question,
      exchanges: [],
    }
    const key = getConversationKey(id)

    const save = () => {
      // Empty after a logout: the answer is lost, like the rest of the session.
      const current = client.getQueryData<Conversation>(key)
      if (current) {
        saveConversation(userId, current)
      }
    }
    const update = (change: (current: Exchange) => Exchange) =>
      client.setQueryData<Conversation>(
        key,
        (current) =>
          current && {
            ...current,
            exchanges: map(current.exchanges, (item) =>
              item.id === exchange.id ? change(item) : item,
            ),
          },
      )

    showConversation(client, {
      id,
      title,
      updated_at: new Date().toISOString(),
      exchanges: [...exchanges, exchange],
    })
    save()
    navigate(getConversationPath(id))

    const controller = new AbortController()
    controllers.set(exchange.id, controller)

    try {
      for await (const event of streamAnswer(question, controller.signal)) {
        update((current) => receiveEvent(current, event))
      }
    } catch {
      const status = controller.signal.aborted ? 'stopped' : 'failed'
      update((current) => ({ ...current, status }))
    } finally {
      controllers.delete(exchange.id)
      save()
    }
  }
}
