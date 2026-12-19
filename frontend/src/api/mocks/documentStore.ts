import {
  compact,
  filter,
  includes,
  last,
  map,
  maxBy,
  pick,
  split,
  toLower,
} from 'lodash-es'
import type { DocumentDetailsValues } from '../../schemas/documentDetails.ts'
import { ApiError } from '../error.ts'
import { httpStatus } from '../httpStatus.ts'
import {
  type DocumentResource,
  type DocumentSummary,
  documentFormatSchema,
  type Person,
  type StoredDocument,
} from './document.ts'
import { getAnalysis, getExpectedResult } from './documentAnalysis.ts'
import {
  canWrite,
  getAccess,
  getDocument,
  readAll,
  saveAll,
  saveDocument,
  sortByDate,
  toPerson,
} from './documentStorage.ts'

/** The documents of the user and the ones shared with them, newest first. */
export function readDocuments(user: Person): DocumentResource[] {
  const documents = map(
    filter(readAll(user), { deletion: null }),
    (document) => {
      const { shares, analysis, deletion, ...rest } = document
      const access = getAccess(document, user.id)

      return (
        access && {
          ...rest,
          access,
          analysis: getAnalysis(analysis, new Date()),
        }
      )
    },
  )

  return sortByDate(compact(documents))
}

/** Every document of the company, without what it contains. */
export const readCompanyDocuments = (user: Person): DocumentSummary[] =>
  map(sortByDate(filter(readAll(user), { deletion: null })), (document) =>
    pick(document, ['id', 'title', 'owner', 'created_at', 'size']),
  )

type NewFile = Pick<File, 'name' | 'size'>

// What changes when a document gets a file. Its analysis starts at once.
function readFile({ name, size }: NewFile) {
  if (includes(name, 'panne')) {
    throw new ApiError(httpStatus.badGateway, undefined)
  }

  const now = new Date().toISOString()

  return {
    format: documentFormatSchema.parse(toLower(last(split(name, '.')))),
    size,
    created_at: now,
    analysis: { started_at: now, result: getExpectedResult(name) },
  }
}

const getNextId = (documents: StoredDocument[]) =>
  (maxBy(documents, 'id')?.id ?? 0) + 1

export function addDocument(user: Person, file: NewFile) {
  const documents = readAll(user)

  saveAll(user, [
    ...documents,
    {
      ...readFile(file),
      id: getNextId(documents),
      title: file.name,
      description: null,
      owner: toPerson(user),
      shares: [],
      deletion: null,
    },
  ])
}

/** The document keeps its title and its shares. The old file goes to the trash. */
export function replaceFile(user: Person, documentId: number, file: NewFile) {
  const document = getDocument(user, documentId, canWrite)
  const replaced = { ...document, ...readFile(file) }
  const deletion = { at: new Date().toISOString(), by: toPerson(user) }

  saveDocument(user, replaced)
  const documents = readAll(user)
  saveAll(user, [
    ...documents,
    { ...document, id: getNextId(documents), deletion },
  ])
}

/** Starts the analysis of a document again. This time it works. */
export const restartAnalysis = (user: Person, documentId: number) =>
  saveDocument(user, {
    ...getDocument(user, documentId, canWrite),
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
  saveDocument(user, {
    ...getDocument(user, documentId, canWrite),
    title,
    description: description || null,
  })
