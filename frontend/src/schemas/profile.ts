import { z } from 'zod'
import { currentPasswordSchema } from './password.ts'

const NAME_MAX_LENGTH = 255

export const emailSchema = z.email('Entrez une adresse e-mail valide.')

export const nameSchema = z
  .string()
  .trim()
  .min(1, 'Entrez votre nom.')
  .max(NAME_MAX_LENGTH, 'Ce nom est trop long.')

/** The password is needed only to change the address. */
export const getProfileSchema = (currentEmail: string) =>
  z
    .object({
      name: nameSchema,
      email: emailSchema,
      current_password: z.string(),
    })
    .refine(
      ({ email, current_password }) =>
        email === currentEmail ||
        currentPasswordSchema.safeParse(current_password).success,
      {
        path: ['current_password'],
        message: 'Entrez votre mot de passe pour changer d’adresse.',
      },
    )

export type ProfileValues = z.infer<ReturnType<typeof getProfileSchema>>
