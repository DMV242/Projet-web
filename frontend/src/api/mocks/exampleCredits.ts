import { map } from 'lodash-es'
import type { Purchase } from './credits.ts'

// From Sunday to Saturday: the shop closes on Sunday afternoon.
const weekPattern = [
  { credits: 4 },
  { credits: 17 },
  { credits: 21 },
  { credits: 12 },
  { credits: 19 },
  { credits: 24 },
  { credits: 9 },
]
const VARIATION = 4
const QUARTER = 3
const BASE = 10

/** Credits used in the company on a day. Always the same for a day. */
export function getExampleUsage(day: string) {
  const date = new Date(day)

  return (
    weekPattern[date.getUTCDay()].credits +
    (date.getUTCDate() % VARIATION) +
    // Two months in a row are not the same.
    (date.getUTCMonth() % QUARTER)
  )
}

/** Part of each person, out of ten. The first one is the user. */
export const examplePeople = [
  { id: 9001, name: 'Chloé Petit', part: 4 },
  { id: 9002, name: 'Karim Benali', part: 2 },
]

export const getPart = (credits: number, part: number) =>
  Math.round((credits * part) / BASE)

const purchases = [
  { number: '013', credits: 500, amount: 6000, daysAgo: 2 },
  { number: '012', credits: 500, amount: 6000, daysAgo: 13 },
  { number: '008', credits: 100, amount: 1500, daysAgo: 61 },
  { number: '003', credits: 1000, amount: 10_000, daysAgo: 103 },
]

export const getExamplePurchases = (now: Date): Purchase[] =>
  map(purchases, ({ number, credits, amount, daysAgo }) => {
    const date = new Date(now)
    date.setDate(date.getDate() - daysAgo)

    return {
      invoice_number: `FAC-${date.getFullYear()}-${number}`,
      credits,
      amount,
      created_at: date.toISOString(),
    }
  })
