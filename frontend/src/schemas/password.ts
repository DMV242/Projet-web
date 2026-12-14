import { z } from 'zod'

export const PASSWORD_MIN_LENGTH = 12

// Same rule as the backend: the length, nothing else.
export const newPasswordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Il faut au moins ${PASSWORD_MIN_LENGTH} caractères.`,
  )
