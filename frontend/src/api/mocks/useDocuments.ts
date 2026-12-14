import { useQuery } from '@tanstack/react-query'
import { some } from 'lodash-es'
import { readCompanyDocuments, readDocuments } from '@/api/mocks/documentStore'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 500
const ANALYSIS_REFRESH = 1000

export const documentsKey = ['mocks', 'documents']

/** Every document the user can read: theirs and the shared ones. */
export function useDocuments() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: documentsKey,
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readDocuments(user)
    },
    // Follows the analyses until the last one ends.
    refetchInterval: ({ state }) =>
      some(state.data, { analysis: { status: 'running' } }) && ANALYSIS_REFRESH,
  })
}

/** Reserved to the organization admins. */
export function useCompanyDocuments() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: [...documentsKey, 'company'],
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readCompanyDocuments(user)
    },
    enabled: user.role === 'org_admin',
  })
}
