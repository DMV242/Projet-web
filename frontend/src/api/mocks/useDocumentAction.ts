import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UserResource } from '@/api/generated/schemas'
import { documentsKey } from '@/api/mocks/useDocuments'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 500

/** An action on the documents: every list is read again after it. */
export function useDocumentAction<Variables, Result>(
  act: (user: UserResource, variables: Variables) => Result,
) {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (variables: Variables) => {
      await wait(DELAY)
      return act(user, variables)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: documentsKey }),
  })
}
