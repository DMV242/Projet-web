const formatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** "3 déc. 2026", in the time zone of the user. */
export const formatDate = (date: string) => formatter.format(new Date(date))
