import { useCreditUsage } from '@/api/mocks/useCredits'
import { BuyCard } from '@/components/credits/BuyCard'
import { CreditStats } from '@/components/credits/CreditStats'
import { CreditsSkeleton } from '@/components/credits/CreditsSkeleton'
import { UsageCard } from '@/components/credits/UsageCard'
import { DemoBadge } from '@/components/DemoBadge'
import { LoadError } from '@/components/LoadError'
import { PageHeader } from '@/components/PageHeader'
import { useCurrentUser } from '@/session/useCurrentUser'

export function CreditsPage() {
  const canBuy = useCurrentUser().permissions.includes('billing.write')
  const { data: usage, isError, refetch } = useCreditUsage()

  return (
    <>
      <title>Crédits · Nexora</title>
      <PageHeader
        title="Crédits"
        description="1 question posée à l’assistant = 1 crédit"
      >
        <DemoBadge />
      </PageHeader>
      {!usage &&
        (isError ? <LoadError onRetry={refetch} /> : <CreditsSkeleton />)}
      {usage && (
        <>
          <CreditStats usage={usage} />
          <div className="flex flex-wrap items-start gap-4">
            <UsageCard usage={usage} />
            {canBuy && <BuyCard />}
          </div>
        </>
      )}
    </>
  )
}
