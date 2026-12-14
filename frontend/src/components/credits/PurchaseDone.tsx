import { Check } from 'lucide-react'
import { Link } from 'react-router'
import type { Purchase } from '@/api/mocks/credits'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { pluralize } from '@/lib/pluralize'
import { paths } from '@/paths'

interface PurchaseDoneProps {
  purchase: Purchase
  onRestart: () => void
}

/** Takes the place of the button: the same pack is not bought twice. */
export function PurchaseDone({
  purchase: { credits, invoice_number },
  onRestart,
}: PurchaseDoneProps) {
  return (
    <>
      <Alert variant="success">
        <Check aria-hidden />
        <AlertDescription className="leading-[1.45]">
          <strong>Paiement accepté.</strong> {pluralize(credits, 'crédit')}{' '}
          ajoutés au solde.{' '}
          <Link to={paths.invoices} className="font-medium underline">
            Voir la facture {invoice_number}
          </Link>
        </AlertDescription>
      </Alert>
      <Button variant="ghost" size="sm" onClick={onRestart}>
        Faire un autre achat
      </Button>
    </>
  )
}
