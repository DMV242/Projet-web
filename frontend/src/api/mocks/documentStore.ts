import { compact, find, map, orderBy, pick } from 'lodash-es'
import { z } from 'zod'
import {
  type DocumentAccess,
  type DocumentResource,
  type DocumentSummary,
  type Person,
  type StoredDocument,
  storedDocumentSchema,
} from './document.ts'
import { getExampleDocuments } from './exampleDocuments.ts'

// Lasts as long as the tab. Each user has their own example company.
const getKey = (userId: number) => `nexora.mocks.documents.${userId}`

const storedSchema = z
  .string()
  .transform((text) => JSON.parse(text))
  .pipe(z.array(storedDocumentSchema))

function readAll(user: Person): StoredDocument[] {
  const stored = sessionStorage.getItem(getKey(user.id))
  const documents =
    stored === null
      ? getExampleDocuments(user, new Date())
      : storedSchema.parse(stored)

  return orderBy(documents, 'created_at', 'desc')
}

/** Nothing when the user cannot read the document. */
function getAccess(
  { owner, shares }: StoredDocument,
  userId: number,
): DocumentAccess | undefined {
  return owner.id === userId
    ? 'owner'
    : find(shares, ({ person }) => person.id === userId)?.right
}

/** The documents of the user and the ones shared with them, newest first. */
export const readDocuments = (user: Person): DocumentResource[] =>
  compact(
    map(readAll(user), ({ shares, ...document }) => {
      const access = getAccess({ shares, ...document }, user.id)

      return access && { ...document, access }
    }),
  )

/** Every document of the company, without what it contains. */
export const readCompanyDocuments = (user: Person): DocumentSummary[] =>
  map(readAll(user), (document) =>
    pick(document, ['id', 'title', 'owner', 'created_at', 'size']),
  )
