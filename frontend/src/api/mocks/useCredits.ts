import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  buyPack,
  readBalance,
  readInvoices,
  readUsage,
} from '@/api/mocks/creditStore'
import type { Pack } from '@/api/mocks/packs'
import { wait } from '@/api/mocks/wait'
import { useCurrentUser } from '@/session/useCurrentUser'

const DELAY = 300
const PAYMENT_DELAY = 1200
const PAYMENT_KEY = ['mocks', 'payment']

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

/** Needs `billing.read`. */
export function useInvoices() {
  const user = useCurrentUser()

  return useQuery({
    queryKey: [...creditsKey, 'invoices'],
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return readInvoices(user)
    },
  })
}

/** Needs `billing.write`. */
export function useBuyPack() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationKey: PAYMENT_KEY,
    mutationFn: async (pack: Pack) => {
      await wait(PAYMENT_DELAY)
      return buyPack(user, pack)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: creditsKey }),
  })

  return {
    ...mutation,
    buy: (pack: Pack) => {
      // A second click can come before the button is disabled.
      if (queryClient.isMutating({ mutationKey: PAYMENT_KEY }) === 0) {
        mutation.mutate(pack)
      }
    },
  }
}
