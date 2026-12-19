import { filter, last, startsWith, sumBy, takeRight } from 'lodash-es'
import type { DayUsage } from '../api/mocks/credits.ts'

const WEEK = 7
// "2026-12" in "2026-12-14".
const MONTH_LENGTH = 7
const PERCENT = 100

const getMonth = (day: string) => day.slice(0, MONTH_LENGTH)
const getDayOfMonth = (day: string) => day.slice(MONTH_LENGTH)

/** The days of the last month in the list, which is the current one. */
export function getMonthDays(days: DayUsage[]) {
  const today = last(days)

  return filter(days, ({ date }) =>
    startsWith(date, getMonth(today?.date ?? date)),
  )
}

export const getWeekDays = (days: DayUsage[]) => takeRight(days, WEEK)

/**
 * Numbers of the month, compared to the same days of the month before: a month
 * that just started would always look smaller than a whole one.
 */
export function getMonthStats(days: DayUsage[]) {
  const month = getMonthDays(days)
  const today = last(month)?.date ?? ''
  const before = filter(
    days,
    ({ date }) =>
      getMonth(date) !== getMonth(today) &&
      getDayOfMonth(date) <= getDayOfMonth(today),
  )
  const used = sumBy(month, 'credits')
  const previous = sumBy(before, 'credits')

  return {
    used,
    previous,
    // Nothing to compare with, when nothing was used before.
    change:
      previous === 0
        ? undefined
        : Math.round(((used - previous) / previous) * PERCENT),
    average: Math.round(used / Math.max(1, month.length)),
  }
}
