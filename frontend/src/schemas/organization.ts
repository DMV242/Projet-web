import { z } from 'zod'

const NAME_MAX_LENGTH = 255

export const organizationNameSchema = z
  .string()
  .trim()
  .min(1, 'Entrez le nom de l’entreprise.')
  .max(NAME_MAX_LENGTH, 'Ce nom est trop long.')

export const settingsSchema = z.object({
  name: organizationNameSchema,
  require_two_factor: z.boolean(),
})

export type SettingsValues = z.infer<typeof settingsSchema>
