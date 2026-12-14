import { z } from 'zod'
import { newPasswordSchema } from './password.ts'

const emailSchema = z.email('Entrez une adresse e-mail valide.')

const confirmationSchema = z.string().min(1, 'Confirmez le mot de passe.')

interface PasswordPair {
  password: string
  password_confirmation: string
}

const passwordsMatch = (values: PasswordPair) =>
  values.password === values.password_confirmation

const passwordsMatchError = {
  path: ['password_confirmation'],
  message: 'Les deux mots de passe ne correspondent pas.',
  // Report the mismatch even when another field is still invalid.
  when: () => true,
}

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Entrez votre mot de passe.'),
  remember: z.boolean(),
})

// Same field names as the API, so its messages find their field.
export const registerSchema = z
  .object({
    organization_name: z
      .string()
      .trim()
      .min(1, 'Entrez le nom de l’entreprise.'),
    name: z.string().trim().min(1, 'Entrez votre nom.'),
    email: emailSchema,
    password: newPasswordSchema,
    password_confirmation: confirmationSchema,
  })
  .refine(passwordsMatch, passwordsMatchError)

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    password_confirmation: confirmationSchema,
  })
  .refine(passwordsMatch, passwordsMatchError)

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type LoginValues = z.infer<typeof loginSchema>
