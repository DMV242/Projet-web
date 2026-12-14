import { useQuery } from '@tanstack/react-query'
import { readSharing } from '@/api/mocks/documentSharing'
import { documentsKey } from '@/api/mocks/useDocuments'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 400

export function useDocumentSharing(documentId: number) {
  const user = useCurrentUser()

  return useQuery({
    queryKey: [...documentsKey, documentId, 'sharing'],
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readSharing(user, documentId)
    },
  })
}
