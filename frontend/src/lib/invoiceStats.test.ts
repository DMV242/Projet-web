import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getInvoiceStats } from './invoiceStats.ts'

const YEAR = 2026
const invoice = { invoice_number: 'FAC-1', credits: 100, amount: 1500 }

test('the total is the one of the year, the credits are all counted', () => {
  const invoices = [
    { ...invoice, created_at: '2026-12-14T10:00:00.000Z' },
    { ...invoice, created_at: '2025-06-01T10:00:00.000Z' },
  ]

  assert.deepEqual(getInvoiceStats(invoices, YEAR), {
    count: 1,
    total: 1500,
    credits: 200,
  })
  assert.equal(getInvoiceStats([], YEAR).total, 0)
})
