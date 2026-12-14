import { z } from 'zod'

const TITLE_MAX_LENGTH = 255
const DESCRIPTION_MAX_LENGTH = 1000

export const documentDetailsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Donnez un titre au document.')
    .max(TITLE_MAX_LENGTH, 'Ce titre est trop long.'),
  // Optional: empty means none.
  description: z
    .string()
    .trim()
    .max(
      DESCRIPTION_MAX_LENGTH,
      `${DESCRIPTION_MAX_LENGTH} caractères au maximum.`,
    ),
})

export type DocumentDetailsValues = z.infer<typeof documentDetailsSchema>
