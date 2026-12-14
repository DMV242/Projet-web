import { filter, groupBy, map, orderBy } from 'lodash-es'
import type { ConversationSummary } from '../api/mocks/conversation.ts'

const DAY = 86_400_000
const WEEK_DAYS = 7
const PERIODS = [
  'Aujourd’hui',
  'Hier',
  '7 derniers jours',
  'Plus ancien',
] as const

type Period = (typeof PERIODS)[number]

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

function getPeriod(date: Date, now: Date): Period {
  // Rounded: a day lasts 23 or 25 hours when the clocks change.
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY)

  if (days <= 0) {
    return 'Aujourd’hui'
  }
  if (days === 1) {
    return 'Hier'
  }
  return days < WEEK_DAYS ? '7 derniers jours' : 'Plus ancien'
}

/** Most recent first, without the empty periods. */
export function groupByPeriod(conversations: ConversationSummary[], now: Date) {
  const sorted = orderBy(conversations, 'updated_at', 'desc')
  const groups = groupBy(sorted, ({ updated_at }) =>
    getPeriod(new Date(updated_at), now),
  )

  return filter(
    map(PERIODS, (period) => ({ period, items: groups[period] ?? [] })),
    ({ items }) => items.length > 0,
  )
}
