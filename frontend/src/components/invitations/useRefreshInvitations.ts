import { useQueryClient } from '@tanstack/react-query'
import { getInvitationsIndexQueryKey } from '@/api/generated'

/** Reads the invitations again, after one was sent or cancelled. */
export function useRefreshInvitations() {
  const queryClient = useQueryClient()

  return () =>
    queryClient.invalidateQueries({ queryKey: getInvitationsIndexQueryKey() })
}
