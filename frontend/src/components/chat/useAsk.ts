import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { map, omit, reject } from 'lodash-es'
import { useNavigate } from 'react-router'
import { askAssistant } from '@/api/mocks/askAssistant'
import type {
  Conversation,
  ConversationSummary,
  Exchange,
} from '@/api/mocks/conversation'
import { saveConversation } from '@/api/mocks/conversationStore'
import {
  conversationsKey,
  getConversationKey,
} from '@/api/mocks/useConversations'
import { creditBalanceKey } from '@/api/mocks/useCreditBalance'
import { getFailure, receiveEvent, startExchange } from '@/lib/exchange'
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

/**
 * Asks a question in this conversation, or in a new one. `retriedId` is the
 * exchange to replace when the same question is sent again.
 */
export function useAsk(conversation: Conversation | undefined) {
  const client = useQueryClient()
  const navigate = useNavigate()
  const { id: userId, organization } = useCurrentUser()

  return async (question: string, retriedId?: string) => {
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
      exchanges: [...reject(exchanges, { id: retriedId }), exchange],
    })
    save()
    navigate(getConversationPath(id))

    const controller = new AbortController()
    controllers.set(exchange.id, controller)

    try {
      const answer = askAssistant(
        organization?.id ?? 0,
        question,
        controller.signal,
      )

      for await (const event of answer) {
        update((current) => receiveEvent(current, event))
      }
    } catch (error) {
      const status = getFailure(error, controller.signal.aborted)
      update((current) => ({ ...current, status }))
    } finally {
      controllers.delete(exchange.id)
      save()
      client.invalidateQueries({ queryKey: creditBalanceKey })
    }
  }
}
