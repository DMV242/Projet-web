import { map } from 'lodash-es'
import { Check, Download } from 'lucide-react'
import { useId } from 'react'
import type { Purchase } from '@/api/mocks/credits'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate } from '@/lib/formatDate'
import { formatEuros } from '@/lib/formatEuros'
import { pluralize } from '@/lib/pluralize'

const FORMATS = ['PDF', 'XML']

interface InvoicesTableProps {
  invoices: Purchase[]
}

export function InvoicesTable({ invoices }: InvoicesTableProps) {
  const reasonId = useId()

  return (
    <>
      <Table className="min-w-[780px]">
        <TableHeader>
          <TableRow>
            <TableHead>Numéro</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Désignation</TableHead>
            <TableHead>Montant TTC</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Télécharger</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {map(invoices, ({ invoice_number, created_at, credits, amount }) => (
            <TableRow key={invoice_number}>
              <TableCell className="font-semibold">{invoice_number}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(created_at)}
              </TableCell>
              <TableCell>Pack {pluralize(credits, 'crédit')}</TableCell>
              <TableCell className="font-semibold">
                {formatEuros(amount)}
              </TableCell>
              <TableCell>
                <Badge variant="success">
                  <Check aria-hidden />
                  Payée (simulé)
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1.5">
                  {map(FORMATS, (format) => (
                    <Button
                      key={format}
                      variant="outline"
                      size="sm"
                      disabled
                      aria-label={`${format} de la facture ${invoice_number}`}
                      aria-describedby={reasonId}
                    >
                      <Download aria-hidden />
                      {format}
                    </Button>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p
        id={reasonId}
        className="px-3 pt-3 pb-2 text-[13px] text-muted-foreground"
      >
        Le téléchargement n’est pas encore disponible : ces factures sont
        fictives.
      </p>
    </>
  )
}
