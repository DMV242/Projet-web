import { last } from 'lodash-es'
import { CircleDollarSign, Clock, ReceiptText } from 'lucide-react'
import type { Purchase } from '@/api/mocks/credits'
import { StatCard } from '@/components/StatCard'
import { formatDate } from '@/lib/formatDate'
import { formatEuros } from '@/lib/formatEuros'
import { formatNumber } from '@/lib/formatNumber'
import { getInvoiceStats } from '@/lib/invoiceStats'
import { pluralize } from '@/lib/pluralize'

interface InvoiceStatsProps {
  // At least one, the newest first.
  invoices: Purchase[]
}

export function InvoiceStats({ invoices }: InvoiceStatsProps) {
  const year = new Date().getFullYear()
  const { count, total, credits } = getInvoiceStats(invoices, year)
  const [latest] = invoices
  const first = last(invoices) ?? latest

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3.5">
      <StatCard
        label={`Total ${year}`}
        icon={ReceiptText}
        value={formatEuros(total)}
        note={pluralize(count, 'facture')}
      />
      <StatCard
        label="Crédits achetés"
        icon={CircleDollarSign}
        value={formatNumber(credits)}
        note={`Depuis le ${formatDate(first.created_at)}`}
      />
      <StatCard
        label="Dernière facture"
        icon={Clock}
        value={formatEuros(latest.amount)}
        note={formatDate(latest.created_at)}
      />
    </div>
  )
}
