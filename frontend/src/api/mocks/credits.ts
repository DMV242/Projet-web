import { z } from 'zod'

const dayUsageSchema = z.object({
  // "2026-12-14", the day of the company.
  date: z.iso.date(),
  credits: z.int().nonnegative(),
})

export const purchaseSchema = z.object({
  invoice_number: z.string(),
  credits: z.int().positive(),
  // In cents, taxes included.
  amount: z.int().positive(),
  created_at: z.iso.datetime(),
})

/** What the company has and did with its credits. */
export const creditUsageSchema = z.object({
  // Every day since the start of last month, today included, oldest first.
  days: z.array(dayUsageSchema),
  // Of this month, the biggest first.
  members: z.array(
    z.object({
      id: z.int(),
      name: z.string(),
      credits: z.int().nonnegative(),
    }),
  ),
  last_purchase: purchaseSchema.nullable(),
})

export type DayUsage = z.infer<typeof dayUsageSchema>
export type Purchase = z.infer<typeof purchaseSchema>
export type CreditUsage = z.infer<typeof creditUsageSchema>
