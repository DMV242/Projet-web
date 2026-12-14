import { useQueryClient } from '@tanstack/react-query'
import { getMembersIndexQueryKey } from '@/api/generated'

/** Reads the accounts again, after an action on one of them. */
export function useRefreshMembers() {
  const queryClient = useQueryClient()

  return () =>
    queryClient.invalidateQueries({ queryKey: getMembersIndexQueryKey() })
}
