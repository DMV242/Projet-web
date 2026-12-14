import { z } from 'zod'
import { documentFormatSchema } from './document.ts'

export const sourceSchema = z.object({
  number: z.int().positive(),
  title: z.string(),
  format: documentFormatSchema,
  // A text file has no pages.
  page: z.int().positive().nullable(),
  excerpt: z.string(),
})

/**
 * What the assistant sends while it answers: the text, then its sources. When
 * no document has the answer, it only sends `not_found`.
 */
export const answerEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string() }),
  z.object({ type: z.literal('sources'), sources: z.array(sourceSchema) }),
  z.object({ type: z.literal('not_found') }),
])

export type Source = z.infer<typeof sourceSchema>
export type AnswerEvent = z.infer<typeof answerEventSchema>
