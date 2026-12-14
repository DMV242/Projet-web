import { CircleDollarSign } from 'lucide-react'
import { useCreditBalance } from '@/api/mocks/useCreditBalance'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'

export function CreditBadge() {
  const { data: balance, isPending } = useCreditBalance()

  if (isPending) {
    return <Skeleton className="h-[22px] w-24" />
  }

  return (
    balance !== undefined && (
      <Badge variant={balance === 0 ? 'destructive' : 'warning'}>
        <CircleDollarSign aria-hidden />
        {pluralize(balance, 'crédit')}
      </Badge>
    )
  )
}
