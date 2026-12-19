import { CircleDollarSign } from 'lucide-react'
import { Link } from 'react-router'
import { useCreditBalance } from '@/api/mocks/useCredits'
import { DARK_BACKGROUND } from '@/components/layout/background'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Credits left in the company, at the bottom of the menu. */
export function CreditCard() {
  const user = useCurrentUser()
  const { data: balance, isPending } = useCreditBalance()
  const canBuy = user.permissions.includes('billing.write')

  if (isPending) {
    return <Skeleton className="h-36 w-full rounded-[14px]" />
  }

  return (
    <section
      aria-label="Crédits"
      className={`flex flex-col items-start gap-1 rounded-[14px] p-4 text-white ${DARK_BACKGROUND}`}
    >
      <span className="mb-1.5 flex size-8 items-center justify-center rounded-lg border border-white/20 bg-white/15">
        <CircleDollarSign aria-hidden className="size-4" />
      </span>
      <p key={balance} className="animate-value font-semibold text-sm">
        {balance === undefined
          ? 'Solde indisponible'
          : `${pluralize(balance, 'crédit')} ${balance > 1 ? 'restants' : 'restant'}`}
      </p>
      <p className="text-xs text-zinc-300">1 question = 1 crédit · fictif</p>
      {canBuy && (
        <Button
          asChild
          size="sm"
          className="mt-2 w-full border-white/25 bg-white/15 shadow-none hover:bg-white/25"
        >
          <Link to={paths.credits}>Acheter des crédits</Link>
        </Button>
      )}
    </section>
  )
}
