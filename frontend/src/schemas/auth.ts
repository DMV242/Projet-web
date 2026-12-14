import { z } from 'zod'

const emailSchema = z.email('Entrez une adresse e-mail valide.')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Entrez votre mot de passe.'),
  remember: z.boolean(),
})

export type LoginValues = z.infer<typeof loginSchema>
