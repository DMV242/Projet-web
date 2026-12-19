const CENTS = 100

const formatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
})

/** "60,00 €", from an amount in cents. */
export const formatEuros = (cents: number) => formatter.format(cents / CENTS)
