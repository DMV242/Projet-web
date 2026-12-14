import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ShareRight } from '@/api/mocks/document'
import { readSharing, removeShare, saveShare } from '@/api/mocks/documentStore'
import { documentsKey } from '@/api/mocks/useDocuments'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 400

const getSharingKey = (documentId: number) => [
  ...documentsKey,
  documentId,
  'sharing',
]

export function useDocumentSharing(documentId: number) {
  const user = useCurrentUser()

  return useQuery({
    queryKey: getSharingKey(documentId),
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readSharing(user, documentId)
    },
  })
}

interface ShareValues {
  personId: number
  right: ShareRight
}

/** Gives access to a colleague, or changes their right. */
export function useSaveShare(documentId: number) {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ personId, right }: ShareValues) => {
      await wait(DELAY)
      saveShare(user, documentId, personId, right)
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: getSharingKey(documentId) }),
  })
}

export function useRemoveShare(documentId: number) {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (personId: number) => {
      await wait(DELAY)
      removeShare(user, documentId, personId)
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: getSharingKey(documentId) }),
  })
}
