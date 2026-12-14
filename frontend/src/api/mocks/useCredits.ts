import { useQuery } from '@tanstack/react-query'
import { readBalance, readUsage } from '@/api/mocks/creditStore'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 300

export const creditsKey = ['mocks', 'credits']

/** Credits left in the company. Every member can read it. */
export function useCreditBalance() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: [...creditsKey, 'balance'],
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readBalance(user)
    },
    enabled: user.organization !== null,
  })
}

/** Needs `billing.read`. */
export function useCreditUsage() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: [...creditsKey, 'usage'],
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readUsage(user)
    },
  })
}
