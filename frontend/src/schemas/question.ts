import { z } from 'zod'

export const questionSchema = z.object({ question: z.string().trim().min(1) })

export type QuestionValues = z.infer<typeof questionSchema>
