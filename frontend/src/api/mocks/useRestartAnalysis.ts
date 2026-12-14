import { useMutation, useQueryClient } from '@tanstack/react-query'
import { restartAnalysis } from '@/api/mocks/documentStore'
import { documentsKey } from '@/api/mocks/useDocuments'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 400

export function useRestartAnalysis() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (documentId: number) => {
      await wait(DELAY)
      restartAnalysis(user, documentId)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: documentsKey }),
  })
}
