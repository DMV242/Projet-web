import { ReceiptText } from 'lucide-react'
import { useInvoices } from '@/api/mocks/useCredits'
import { InvoiceStats } from '@/components/credits/InvoiceStats'
import { InvoicesTable } from '@/components/credits/InvoicesTable'
import { DemoBadge } from '@/components/DemoBadge'
import { EmptyState } from '@/components/EmptyState'
import { LoadError } from '@/components/LoadError'
import { PageHeader } from '@/components/PageHeader'
import { TableSkeleton } from '@/components/TableSkeleton'
import { useCurrentUser } from '@/session/useCurrentUser'

export function InvoicesPage() {
  const { organization } = useCurrentUser()
  const { data: invoices, isError, refetch } = useInvoices()
  const hasInvoices = invoices !== undefined && invoices.length > 0

  return (
    <>
      <title>Factures · Nexora</title>
      <PageHeader title="Factures" description={organization?.name}>
        <DemoBadge />
      </PageHeader>
      {hasInvoices && <InvoiceStats invoices={invoices} />}
      <section
        aria-label="Liste des factures"
        className="rounded-[14px] border bg-card px-4 py-1.5 shadow-xs"
      >
        {!invoices &&
          (isError ? (
            <LoadError onRetry={refetch} />
          ) : (
            <TableSkeleton label="Chargement des factures…" />
          ))}
        {invoices?.length === 0 && (
          <EmptyState icon={ReceiptText} title="Aucune facture">
            Chaque achat de crédits ajoute sa facture ici.
          </EmptyState>
        )}
        {hasInvoices && <InvoicesTable invoices={invoices} />}
      </section>
    </>
  )
}
