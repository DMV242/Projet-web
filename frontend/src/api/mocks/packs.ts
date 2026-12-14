/** A number of credits with its price, in cents, taxes included. */
export interface Pack {
  credits: number
  amount: number
  isPopular?: boolean
}

export const packs: Pack[] = [
  { credits: 100, amount: 1500 },
  { credits: 500, amount: 6000, isPopular: true },
  { credits: 1000, amount: 10_000 },
]
