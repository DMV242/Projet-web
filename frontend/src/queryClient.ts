import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/error'
import { getMeShowQueryKey } from '@/api/generated'
import { clearToken, getToken } from '@/session/token'

const MAX_RETRIES = 2

// Any refused call ends the session: RequireSession then shows the login page.
function endRefusedSession(error: Error) {
  if (getToken() && error instanceof ApiError && error.endsSession) {
    clearToken()
    queryClient.resetQueries({ queryKey: getMeShowQueryKey() })
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: endRefusedSession }),
  mutationCache: new MutationCache({ onError: endRefusedSession }),
  defaultOptions: {
    queries: {
      retry: (failures, error) =>
        failures < MAX_RETRIES && !(error instanceof ApiError && error.isFinal),
    },
  },
})
