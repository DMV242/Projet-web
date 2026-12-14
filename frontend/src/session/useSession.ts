import { useQueryClient } from '@tanstack/react-query'
import { getMeShowQueryKey } from '@/api/generated'
import type { Login200 } from '@/api/generated/schemas'
import { clearToken, saveToken } from '@/session/token'

/** Starts and ends the session. Both forget the data of the previous user. */
export function useSession() {
  const queryClient = useQueryClient()

  return {
    open: ({ token, user }: Login200, remember: boolean) => {
      queryClient.clear()
      saveToken(token, remember)
      queryClient.setQueryData(getMeShowQueryKey(), user)
    },
    close: () => {
      clearToken()
      queryClient.clear()
    },
  }
}
