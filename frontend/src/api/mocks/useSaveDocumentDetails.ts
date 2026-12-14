import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveDetails } from '@/api/mocks/documentStore'
import { documentsKey } from '@/api/mocks/useDocuments'
import { wait } from '@/api/mocks/wait'
import type { DocumentDetailsValues } from '@/schemas/documentDetails'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 600

export function useSaveDocumentDetails(documentId: number) {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: DocumentDetailsValues) => {
      await wait(DELAY)
      saveDetails(user, documentId, values)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: documentsKey }),
  })
}
