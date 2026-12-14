import { z } from 'zod'

export const PASSWORD_MIN_LENGTH = 12

// Same rule as the backend: the length, nothing else.
export const newPasswordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Il faut au moins ${PASSWORD_MIN_LENGTH} caractères.`,
  )

export const currentPasswordSchema = z
  .string()
  .min(1, 'Entrez votre mot de passe.')

export const confirmationSchema = z
  .string()
  .min(1, 'Confirmez le mot de passe.')

interface PasswordPair {
  password: string
  password_confirmation: string
}

export const passwordsMatch = (values: PasswordPair) =>
  values.password === values.password_confirmation

export const passwordsMatchError = {
  path: ['password_confirmation'],
  message: 'Les deux mots de passe ne correspondent pas.',
  // Report the mismatch even when another field is still invalid.
  when: () => true,
}

export const changePasswordSchema = z
  .object({
    current_password: currentPasswordSchema,
    password: newPasswordSchema,
    password_confirmation: confirmationSchema,
  })
  .refine(passwordsMatch, passwordsMatchError)

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
