import { filter, flatMap, map, maxBy, orderBy, sumBy, uniqBy } from 'lodash-es'
import { z } from 'zod'
import { getMonthDays } from '../../lib/creditUsage.ts'
import { getRecentDays, toDay } from '../../lib/days.ts'
import {
  type CreditUsage,
  creditUsageSchema,
  purchaseSchema,
} from './credits.ts'
import {
  examplePeople,
  getExamplePurchases,
  getExampleUsage,
  getPart,
} from './exampleCredits.ts'

const STARTING_BALANCE = 312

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
