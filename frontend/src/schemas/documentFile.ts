import { z } from 'zod'

const MAX_SIZE = 10_485_760

/** A file that can be uploaded. The API checks its content too. */
export const documentFileSchema = z.object({
  name: z
    .string()
    .regex(
      /\.(txt|pdf|docx)$/i,
      'Format refusé : seuls TXT, PDF et DOCX sont acceptés.',
    ),
  size: z
    .number()
    .min(1, 'Ce fichier est vide.')
    .max(MAX_SIZE, 'Fichier trop lourd : 10 Mo au maximum.'),
})
