export const TRASH_DAYS = 30
const MS_PER_DAY = 86_400_000
// From then on, the line warns.
const LAST_DAYS = 7

/** Days before a deleted document is erased. Zero: it is already gone. */
export const getDaysLeft = (deletedAt: string, now = Date.now()) =>
  Math.max(
    0,
    TRASH_DAYS - Math.floor((now - Date.parse(deletedAt)) / MS_PER_DAY),
  )

export const isEndingSoon = (daysLeft: number) => daysLeft <= LAST_DAYS
