import {
  filter,
  flatMap,
  last,
  map,
  max,
  maxBy,
  orderBy,
  padStart,
  split,
  sumBy,
  uniqBy,
} from 'lodash-es'
import { z } from 'zod'
import { getMonthDays } from '../../lib/creditUsage.ts'
import { getRecentDays, toDay } from '../../lib/days.ts'
import { ApiError } from '../error.ts'
import { httpStatus } from '../httpStatus.ts'
import {
  type CreditUsage,
  creditUsageSchema,
  type Purchase,
  purchaseSchema,
} from './credits.ts'
import {
  examplePeople,
  getExamplePurchases,
  getExampleUsage,
  getPart,
} from './exampleCredits.ts'
import type { Pack } from './packs.ts'

const STARTING_BALANCE = 312
const NUMBER_LENGTH = 3
const REFUSAL_KEY = 'nexora.mocks.credits.refus'

/** The credits belong to the company, and each user spends them. */
export interface CreditUser {
  id: number
  name: string
  organization: { id: number } | null
}

const usageSchema = z.object({
  date: z.iso.date(),
  person: z.object({ id: z.int(), name: z.string() }),
  credits: z.int().nonnegative(),
})

const accountSchema = z.object({
  balance: z.int().nonnegative(),
  usages: z.array(usageSchema),
  purchases: z.array(purchaseSchema),
})

type Account = z.infer<typeof accountSchema>

// Lasts as long as the tab.
const getKey = ({ organization }: CreditUser) =>
  `nexora.mocks.credits.${organization?.id}`

function getExampleAccount({ id, name }: CreditUser, now: Date): Account {
  const usages = flatMap(getRecentDays(now), (date) => {
    const total = getExampleUsage(date)
    const others = map(examplePeople, ({ part, ...person }) => ({
      date,
      person,
      credits: getPart(total, part),
    }))

    return [
      {
        date,
        person: { id, name },
        credits: total - sumBy(others, 'credits'),
      },
      ...others,
    ]
  })

  return {
    balance: STARTING_BALANCE,
    usages,
    purchases: getExamplePurchases(now),
  }
}

const saveAccount = (user: CreditUser, account: Account) =>
  sessionStorage.setItem(getKey(user), JSON.stringify(account))

function readAccount(user: CreditUser): Account {
  const stored = sessionStorage.getItem(getKey(user))

  if (stored !== null) {
    const { success, data } = accountSchema.safeParse(JSON.parse(stored))

    // Otherwise, an older version of these mocks wrote it: start again.
    if (success) {
      return data
    }
  }

  const example = getExampleAccount(user, new Date())
  saveAccount(user, example)
  return example
}

export const readBalance = (user: CreditUser) => readAccount(user).balance

export const saveBalance = (user: CreditUser, balance: number) =>
  saveAccount(user, { ...readAccount(user), balance })

/** The price of an answer. */
export function spendCredit(user: CreditUser) {
  const { balance, usages, purchases } = readAccount(user)
  const { id, name } = user

  saveAccount(user, {
    balance: Math.max(0, balance - 1),
    usages: [
      ...usages,
      { date: toDay(new Date()), person: { id, name }, credits: 1 },
    ],
    purchases,
  })
}

export function readUsage(user: CreditUser, now = new Date()): CreditUsage {
  const { usages, purchases } = readAccount(user)
  const days = map(getRecentDays(now), (date) => ({
    date,
    credits: sumBy(filter(usages, { date }), 'credits'),
  }))
  const [{ date: monthStart }] = getMonthDays(days)
  const ofMonth = filter(usages, ({ date }) => date >= monthStart)
  const members = map(uniqBy(map(ofMonth, 'person'), 'id'), (person) => ({
    ...person,
    credits: sumBy(filter(ofMonth, { person: { id: person.id } }), 'credits'),
  }))

  return creditUsageSchema.parse({
    days,
    members: orderBy(filter(members, 'credits'), 'credits', 'desc'),
    last_purchase: maxBy(purchases, 'created_at') ?? null,
  })
}

/** Every purchase has its invoice. The newest comes first. */
export const readInvoices = (user: CreditUser): Purchase[] =>
  orderBy(readAccount(user).purchases, 'created_at', 'desc')

// "FAC-2026-014", after "FAC-2026-013".
function getNextNumber(purchases: Purchase[], now: Date) {
  const numbers = map(purchases, ({ invoice_number }) =>
    Number(last(split(invoice_number, '-'))),
  )
  const next = padStart(String((max(numbers) ?? 0) + 1), NUMBER_LENGTH, '0')

  return `FAC-${now.getFullYear()}-${next}`
}

/** Simulates a payment. To see a refusal: README.md. */
export function buyPack(user: CreditUser, { credits, amount }: Pack): Purchase {
  if (sessionStorage.getItem(REFUSAL_KEY) !== null) {
    throw new ApiError(httpStatus.paymentRequired, {
      message: 'The payment was refused.',
      code: 'payment_refused',
    })
  }

  const account = readAccount(user)
  const now = new Date()
  const purchase = {
    invoice_number: getNextNumber(account.purchases, now),
    credits,
    amount,
    created_at: now.toISOString(),
  }

  saveAccount(user, {
    ...account,
    balance: account.balance + credits,
    purchases: [...account.purchases, purchase],
  })

  return purchase
}
