import { z } from 'zod'
import { organizationNameSchema } from './organization.ts'
import {
  confirmationSchema,
  currentPasswordSchema,
  newPasswordSchema,
  passwordsMatch,
  passwordsMatchError,
} from './password.ts'
import { emailSchema, nameSchema } from './profile.ts'

export const loginSchema = z.object({
  email: emailSchema,
  password: currentPasswordSchema,
  remember: z.boolean(),
})

// Same field names as the API, so its messages find their field.
export const registerSchema = z
  .object({
    organization_name: organizationNameSchema,
    name: nameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    password_confirmation: confirmationSchema,
  })
  .refine(passwordsMatch, passwordsMatchError)

export const acceptInvitationSchema = z
  .object({
    name: nameSchema,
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

export type AcceptInvitationValues = z.infer<typeof acceptInvitationSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type LoginValues = z.infer<typeof loginSchema>
