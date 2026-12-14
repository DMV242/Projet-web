import { z } from 'zod'

export const sourceSchema = z.object({
  number: z.int().positive(),
  title: z.string(),
  format: z.enum(['txt', 'pdf', 'docx']),
  // A text file has no pages.
  page: z.int().positive().nullable(),
  excerpt: z.string(),
})

/** What the assistant sends while it answers: the text, then its sources. */
export const answerEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string() }),
  z.object({ type: z.literal('sources'), sources: z.array(sourceSchema) }),
])

export type Source = z.infer<typeof sourceSchema>
export type AnswerEvent = z.infer<typeof answerEventSchema>
