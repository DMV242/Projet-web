import { z } from 'zod'

export const documentFormatSchema = z.enum(['txt', 'pdf', 'docx'])

const personSchema = z.object({
  id: z.int(),
  name: z.string(),
  email: z.string(),
})

export const shareRightSchema = z.enum(['read', 'write'])

const analysisResultSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('done') }),
  z.object({ status: z.literal('failed'), reason: z.enum(['no_text']) }),
])

const shareSchema = z.object({
  person: personSchema,
  right: shareRightSchema,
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
  // The result is known from the start: only the time hides it.
  analysis: z.object({
    started_at: z.iso.datetime(),
    result: analysisResultSchema,
  }),
  // In the trash, once deleted.
  deletion: z.object({ at: z.iso.datetime(), by: personSchema }).nullable(),
})

export type DocumentFormat = z.infer<typeof documentFormatSchema>
export type Person = z.infer<typeof personSchema>
export type AnalysisResult = z.infer<typeof analysisResultSchema>

/** Reading of the file, before the assistant can use it. */
export type Analysis =
  | AnalysisResult
  // From 0 to 100.
  | { status: 'running'; progress: number }

export type ShareRight = z.infer<typeof shareRightSchema>
export type Share = z.infer<typeof shareSchema>
export type StoredDocument = z.infer<typeof storedDocumentSchema>

/** What the user can do with a document. */
export type DocumentAccess = 'owner' | ShareRight

/** A document the user can read. */
export interface DocumentResource
  extends Omit<StoredDocument, 'shares' | 'analysis' | 'deletion'> {
  access: DocumentAccess
  analysis: Analysis
}

/** What an organization admin sees of a document they cannot read. */
export type DocumentSummary = Pick<
  StoredDocument,
  'id' | 'title' | 'owner' | 'created_at' | 'size'
>

/** Who can read a document, and who could. Only its owner sees it. */
export interface DocumentSharing {
  owner: Person
  shares: Share[]
  // Colleagues without access yet.
  candidates: Person[]
}

/** A document in the trash. */
export interface TrashedDocument {
  id: number
  title: string
  owner: Person
  deleted_at: string
  deleted_by: Person
}
