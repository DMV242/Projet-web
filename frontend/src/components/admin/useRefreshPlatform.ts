import { useQueryClient } from '@tanstack/react-query'
import {
  getAdminOrganizationsIndexQueryKey,
  getAdminUsersIndexQueryKey,
} from '@/api/generated'

/** Reads both lists again: an action on one can change the other. */
export function useRefreshPlatform() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: getAdminOrganizationsIndexQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getAdminUsersIndexQueryKey(),
      }),
    ])
}
