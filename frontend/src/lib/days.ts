import { map, padStart, range } from 'lodash-es'

/** "2026-12-14", in the time zone of the user. */
export const toDay = (date: Date) =>
  `${date.getFullYear()}-${padStart(String(date.getMonth() + 1), 2, '0')}-${padStart(String(date.getDate()), 2, '0')}`

/** Every day from the first of last month to this one, oldest first. */
export function getRecentDays(now: Date) {
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const daysOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
  const count = daysOfLastMonth.getDate() + now.getDate()

  return map(range(count), (index) =>
    toDay(
      new Date(start.getFullYear(), start.getMonth(), start.getDate() + index),
    ),
  )
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('fr-FR', {
    ...options,
    // A day has no time: reading it in another zone could change it.
    timeZone: 'UTC',
  })

  return (day: string) => formatter.format(new Date(day))
}

/** "14 déc." */
export const formatDay = format({ day: 'numeric', month: 'short' })
/** "lundi 14 décembre" */
export const formatLongDay = format({
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
/** "décembre 2026" */
export const formatMonth = format({ month: 'long', year: 'numeric' })
/** "novembre" */
export const formatMonthName = format({ month: 'long' })
