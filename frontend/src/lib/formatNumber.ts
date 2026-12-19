const formatter = new Intl.NumberFormat('fr-FR')

/** "2 100" */
export const formatNumber = (value: number) => formatter.format(value)
