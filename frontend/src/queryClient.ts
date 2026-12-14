import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/error'
import { getMeShowQueryKey } from '@/api/generated'
import { clearToken, getToken } from '@/session/token'

const MAX_RETRIES = 2

// A refused call can close the application: RequireSession then shows the login
// page, or RequireTwoFactor the setup.
function handleRefusal(error: Error) {
  if (getToken() && error instanceof ApiError && error.endsSession) {
    clearToken()
    queryClient.resetQueries({ queryKey: getMeShowQueryKey() })
  }

  if (error instanceof ApiError && error.code === 'two_factor_setup_required') {
    queryClient.invalidateQueries({ queryKey: getMeShowQueryKey() })
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleRefusal }),
  mutationCache: new MutationCache({ onError: handleRefusal }),
  defaultOptions: {
    queries: {
      retry: (failures, error) =>
        failures < MAX_RETRIES && !(error instanceof ApiError && error.isFinal),
    },
  },
})
