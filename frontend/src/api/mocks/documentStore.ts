import {
  compact,
  find,
  includes,
  last,
  map,
  maxBy,
  orderBy,
  pick,
  split,
  toLower,
} from 'lodash-es'
import { z } from 'zod'
import type { DocumentDetailsValues } from '../../schemas/documentDetails.ts'
import { ApiError } from '../error.ts'
import { httpStatus } from '../httpStatus.ts'
import {
  type DocumentAccess,
  type DocumentResource,
  type DocumentSummary,
  documentFormatSchema,
  type Person,
  type StoredDocument,
  storedDocumentSchema,
} from './document.ts'
import { getAnalysis, getExpectedResult } from './documentAnalysis.ts'
import { getExampleDocuments } from './exampleDocuments.ts'

// Lasts as long as the tab. Each user has their own example company.
const getKey = (userId: number) => `nexora.mocks.documents.${userId}`

const storedSchema = z
  .string()
  .transform((text) => JSON.parse(text))
  .pipe(z.array(storedDocumentSchema))

const saveAll = (user: Person, documents: StoredDocument[]) =>
  sessionStorage.setItem(getKey(user.id), JSON.stringify(documents))

function readAll(user: Person): StoredDocument[] {
  const stored = sessionStorage.getItem(getKey(user.id))

  if (stored !== null) {
    return storedSchema.parse(stored)
  }

  const examples = getExampleDocuments(pick(user, ['id', 'name']), new Date())
  saveAll(user, examples)
  return examples
}

// Files added together can have the same date: the last one comes first.
const sortByDate = <Item extends DocumentSummary>(documents: Item[]) =>
  orderBy(documents, ['created_at', 'id'], ['desc', 'desc'])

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
export function readDocuments(user: Person): DocumentResource[] {
  const documents = map(readAll(user), (document) => {
    const { shares, analysis, ...rest } = document
    const access = getAccess(document, user.id)

    return (
      access && {
        ...rest,
        access,
        analysis: getAnalysis(analysis, new Date()),
      }
    )
  })

  return sortByDate(compact(documents))
}

/** Every document of the company, without what it contains. */
export const readCompanyDocuments = (user: Person): DocumentSummary[] =>
  map(sortByDate(readAll(user)), (document) =>
    pick(document, ['id', 'title', 'owner', 'created_at', 'size']),
  )

/** Adds a file, whose analysis starts at once. */
export function addDocument(
  { id, name }: Person,
  file: Pick<File, 'name' | 'size'>,
) {
  if (includes(file.name, 'panne')) {
    throw new ApiError(httpStatus.badGateway, undefined)
  }

  const owner = { id, name }
  const documents = readAll(owner)
  const now = new Date().toISOString()

  saveAll(owner, [
    ...documents,
    {
      id: (maxBy(documents, 'id')?.id ?? 0) + 1,
      title: file.name,
      description: null,
      format: documentFormatSchema.parse(toLower(last(split(file.name, '.')))),
      size: file.size,
      created_at: now,
      owner,
      shares: [],
      analysis: { started_at: now, result: getExpectedResult(file.name) },
    },
  ])
}

/** Changes a document that the user can write. */
function updateDocument(
  user: Person,
  documentId: number,
  change: Partial<StoredDocument>,
) {
  const documents = readAll(user)
  const document = find(documents, { id: documentId })

  if (
    !document ||
    includes([undefined, 'read'], getAccess(document, user.id))
  ) {
    throw new ApiError(httpStatus.notFound, undefined)
  }

  saveAll(
    user,
    map(documents, (item) =>
      item === document ? { ...item, ...change } : item,
    ),
  )
}

/** Starts the analysis of a document again. This time it works. */
export const restartAnalysis = (user: Person, documentId: number) =>
  updateDocument(user, documentId, {
    analysis: {
      started_at: new Date().toISOString(),
      result: { status: 'done' },
    },
  })

export const saveDetails = (
  user: Person,
  documentId: number,
  { title, description }: DocumentDetailsValues,
) =>
  updateDocument(user, documentId, { title, description: description || null })
