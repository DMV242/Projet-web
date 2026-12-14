import { useMutation, useQueryClient } from '@tanstack/react-query'
import { compact, map } from 'lodash-es'
import { addDocument } from '@/api/mocks/documentStore'
import { documentsKey } from '@/api/mocks/useDocuments'
import { wait } from '@/api/mocks/wait'
import type { FileRefusal } from '@/lib/checkFiles'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 900

/** Sends each file on its own, and gives back the ones that failed. */
export function useUploadDocuments() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (files: File[]): Promise<FileRefusal[]> => {
      await wait(DELAY)

      return compact(
        map(files, (file) => {
          try {
            addDocument(user, file)
          } catch {
            return {
              name: file.name,
              reason: 'L’envoi a échoué. Réessayez dans quelques instants.',
            }
          }
        }),
      )
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: documentsKey }),
  })
}
