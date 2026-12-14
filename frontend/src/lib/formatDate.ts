const formatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** "3 déc. 2026", in the time zone of the user. */
export const formatDate = (date: string) => formatter.format(new Date(date))

const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
})

/** "3 déc. 2026 · 14:02", in the time zone of the user. */
export const formatDateTime = (date: string) =>
  `${formatDate(date)} · ${timeFormatter.format(new Date(date))}`
