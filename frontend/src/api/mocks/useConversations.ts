import { useQuery } from '@tanstack/react-query'
import { map, omit } from 'lodash-es'
import { ApiError } from '@/api/error'
import { httpStatus } from '@/api/httpStatus'
import type { ConversationSummary } from '@/api/mocks/conversation'
import {
  readConversation,
  readConversations,
} from '@/api/mocks/conversationStore'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 400

export const conversationsKey = ['mocks', 'conversations']
export const getConversationKey = (id: string) => [...conversationsKey, id]

/** The conversations of the user, without their content. */
export function useConversations() {
  const { id: userId } = useCurrentUser()

  return useQuery({
    queryKey: conversationsKey,
    queryFn: async ({ signal }): Promise<ConversationSummary[]> => {
      await wait(DELAY, signal)
      return map(readConversations(userId), (item) => omit(item, 'exchanges'))
    },
    // Updated by useAsk: reading again would lose the answer being written.
    staleTime: Number.POSITIVE_INFINITY,
  })
}

export function useConversation(id: string | undefined) {
  const { id: userId } = useCurrentUser()

  return useQuery({
    queryKey: getConversationKey(id ?? ''),
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      const conversation = readConversation(userId, id ?? '')

      if (!conversation) {
        throw new ApiError(httpStatus.notFound, undefined)
      }
      return conversation
    },
    enabled: id !== undefined,
    staleTime: Number.POSITIVE_INFINITY,
  })
}
