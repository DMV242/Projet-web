import { useQuery } from '@tanstack/react-query'
import { readBalance } from '@/api/mocks/creditStore'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 300

export const creditBalanceKey = ['mocks', 'credits', 'balance']

/** Credits left in the company. Every member can read it. */
export function useCreditBalance() {
  const { organization } = useCurrentUser()

  return useQuery({
    queryKey: creditBalanceKey,
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readBalance(organization?.id ?? 0)
    },
    enabled: organization !== null,
  })
}
