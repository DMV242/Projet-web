import { z } from 'zod'

export const documentFormatSchema = z.enum(['txt', 'pdf', 'docx'])

const personSchema = z.object({ id: z.int(), name: z.string() })

const MAX_PROGRESS = 100

/** Reading of the file, before the assistant can use it. */
const analysisSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('running'),
    progress: z.int().min(0).max(MAX_PROGRESS),
  }),
  z.object({ status: z.literal('done') }),
  z.object({ status: z.literal('failed'), reason: z.enum(['no_text']) }),
])

const shareSchema = z.object({
  person: personSchema,
  right: z.enum(['read', 'write']),
})

/** A document as the server keeps it. */
export const storedDocumentSchema = z.object({
  id: z.int().positive(),
  title: z.string(),
  description: z.string().nullable(),
  format: documentFormatSchema,
  // In bytes.
  size: z.int().nonnegative(),
  created_at: z.iso.datetime(),
  owner: personSchema,
  shares: z.array(shareSchema),
  analysis: analysisSchema,
})

export type DocumentFormat = z.infer<typeof documentFormatSchema>
export type Person = z.infer<typeof personSchema>
export type Analysis = z.infer<typeof analysisSchema>
export type Share = z.infer<typeof shareSchema>
export type StoredDocument = z.infer<typeof storedDocumentSchema>

/** What the user can do with a document. */
export type DocumentAccess = 'owner' | Share['right']

/** A document the user can read. */
export interface DocumentResource extends Omit<StoredDocument, 'shares'> {
  access: DocumentAccess
}

/** What an organization admin sees of a document they cannot read. */
export type DocumentSummary = Pick<
  StoredDocument,
  'id' | 'title' | 'owner' | 'created_at' | 'size'
>
