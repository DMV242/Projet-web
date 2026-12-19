import { find, map, orderBy, pick } from 'lodash-es'
import { z } from 'zod'
import { ApiError } from '../error.ts'
import { httpStatus } from '../httpStatus.ts'
import {
  type DocumentAccess,
  type DocumentSummary,
  type Person,
  type StoredDocument,
  storedDocumentSchema,
} from './document.ts'
import { getExampleDocuments } from './exampleDocuments.ts'

// Lasts as long as the tab. Each user has their own example company.
const getKey = (userId: number) => `nexora.mocks.documents.${userId}`

const storedSchema = z.array(storedDocumentSchema)

// The connected user has more than that.
export const toPerson = (user: Person): Person =>
  pick(user, ['id', 'name', 'email'])

export const saveAll = (user: Person, documents: StoredDocument[]) =>
  sessionStorage.setItem(getKey(user.id), JSON.stringify(documents))

export function readAll(user: Person): StoredDocument[] {
  const stored = sessionStorage.getItem(getKey(user.id))

  if (stored !== null) {
    const { success, data } = storedSchema.safeParse(JSON.parse(stored))

    // Otherwise, an older version of these mocks wrote it: start again.
    if (success) {
      return data
    }
  }

  const examples = getExampleDocuments(toPerson(user), new Date())
  saveAll(user, examples)
  return examples
}

// Files added together can have the same date: the last one comes first.
export const sortByDate = <Item extends DocumentSummary>(documents: Item[]) =>
  orderBy(documents, ['created_at', 'id'], ['desc', 'desc'])

/** Nothing when the user cannot read the document. */
export function getAccess(
  { owner, shares }: StoredDocument,
  userId: number,
): DocumentAccess | undefined {
  return owner.id === userId
    ? 'owner'
    : find(shares, ({ person }) => person.id === userId)?.right
}

export const canWrite = (access: DocumentAccess) => access !== 'read'
export const isOwner = (access: DocumentAccess) => access === 'owner'

/** A document out of the trash, when the access of the user is enough. */
export function getDocument(
  user: Person,
  documentId: number,
  isEnough: (access: DocumentAccess) => boolean,
) {
  const document = find(readAll(user), { id: documentId, deletion: null })
  const access = document && getAccess(document, user.id)

  if (!document || !access || !isEnough(access)) {
    throw new ApiError(httpStatus.notFound, undefined)
  }

  return document
}

export const saveDocument = (user: Person, document: StoredDocument) =>
  saveAll(
    user,
    map(readAll(user), (item) => (item.id === document.id ? document : item)),
  )
