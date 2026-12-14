import { filter, sumBy } from 'lodash-es'
import type { Purchase } from '../api/mocks/credits.ts'

/** What the company paid in a year, and the credits it got since the start. */
export function getInvoiceStats(invoices: Purchase[], year: number) {
  const ofYear = filter(
    invoices,
    ({ created_at }) => new Date(created_at).getFullYear() === year,
  )

  return {
    count: ofYear.length,
    total: sumBy(ofYear, 'amount'),
    credits: sumBy(invoices, 'credits'),
  }
}
