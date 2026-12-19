const MS_PER_DAY = 86_400_000

/** "Dans 7 jours". Undefined once the date is over. */
export function getTimeLeft(date: string, now = Date.now()) {
  const days = Math.ceil((Date.parse(date) - now) / MS_PER_DAY)

  if (days <= 0) {
    return undefined
  }

  return days === 1 ? 'Dans 1 jour' : `Dans ${days} jours`
}
