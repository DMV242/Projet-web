import { useQueryClient } from '@tanstack/react-query'
import { getMeShowQueryKey } from '@/api/generated'

/** Reads the connected user again, after an action that changes it. */
export function useRefreshCurrentUser() {
  const queryClient = useQueryClient()

  return () => queryClient.invalidateQueries({ queryKey: getMeShowQueryKey() })
}
