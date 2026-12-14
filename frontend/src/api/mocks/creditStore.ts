import { z } from 'zod'

const STARTING_BALANCE = 312

// Lasts as long as the tab. The balance belongs to the company.
const getKey = (organizationId: number) =>
  `nexora.mocks.credits.${organizationId}`

const balanceSchema = z.coerce.number().int().nonnegative()

export const readBalance = (organizationId: number) =>
  balanceSchema.parse(
    sessionStorage.getItem(getKey(organizationId)) ?? STARTING_BALANCE,
  )

export const saveBalance = (organizationId: number, balance: number) =>
  sessionStorage.setItem(getKey(organizationId), String(balance))
