import {
  ChartColumn,
  CircleDollarSign,
  MessageCircle,
  ReceiptText,
} from 'lucide-react'
import type { CreditUsage } from '@/api/mocks/credits'
import { useCreditBalance } from '@/api/mocks/useCredits'
import { StatCard } from '@/components/StatCard'
import { Badge } from '@/components/ui/badge'
import { getMonthStats } from '@/lib/creditUsage'
import { formatMonthName } from '@/lib/days'
import { formatDate } from '@/lib/formatDate'
import { formatEuros } from '@/lib/formatEuros'
import { formatNumber } from '@/lib/formatNumber'

interface CreditStatsProps {
  usage: CreditUsage
}

export function CreditStats({
  usage: { days, last_purchase },
}: CreditStatsProps) {
  const { data: balance } = useCreditBalance()
  const { used, previous, change, average } = getMonthStats(days)
  // The list starts on the first of last month.
  const lastMonth = formatMonthName(days[0].date)

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-3.5">
      <StatCard
        label="Solde"
        icon={CircleDollarSign}
        value={balance === undefined ? '–' : formatNumber(balance)}
        badge={<Badge variant="warning">crédits</Badge>}
        note="Sans date limite"
      />
      <StatCard
        label="Utilisés ce mois"
        icon={MessageCircle}
        value={formatNumber(used)}
        badge={
          change !== undefined && (
            // More usage is neither good nor bad: no green, no red.
            <Badge variant="muted">
              {change > 0 && '+'}
              {change} %
            </Badge>
          )
        }
        note={`${formatNumber(previous)} aux mêmes dates en ${lastMonth}`}
      />
      <StatCard
        label="Moyenne par jour"
        icon={ChartColumn}
        value={formatNumber(average)}
        note="Depuis le début du mois"
      />
      <StatCard
        label="Dernier achat"
        icon={ReceiptText}
        value={last_purchase ? formatNumber(last_purchase.credits) : '–'}
        note={
          last_purchase
            ? `${formatDate(last_purchase.created_at)} · ${formatEuros(last_purchase.amount)}`
            : 'Aucun achat'
        }
      />
    </div>
  )
}
