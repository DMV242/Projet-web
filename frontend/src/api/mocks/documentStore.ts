import {
  compact,
  find,
  includes,
  last,
  map,
  maxBy,
  orderBy,
  pick,
  reject,
  some,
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
  type DocumentSharing,
  type DocumentSummary,
  documentFormatSchema,
  type Person,
  type ShareRight,
  type StoredDocument,
  storedDocumentSchema,
} from './document.ts'
import { getAnalysis, getExpectedResult } from './documentAnalysis.ts'
import { exampleColleagues, getExampleDocuments } from './exampleDocuments.ts'

// Lasts as long as the tab. Each user has their own example company.
const getKey = (userId: number) => `nexora.mocks.documents.${userId}`

const storedSchema = z.array(storedDocumentSchema)

// The connected user has more than that.
const toPerson = (user: Person): Person => pick(user, ['id', 'name', 'email'])

const saveAll = (user: Person, documents: StoredDocument[]) =>
  sessionStorage.setItem(getKey(user.id), JSON.stringify(documents))

function readAll(user: Person): StoredDocument[] {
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
export function addDocument(user: Person, file: Pick<File, 'name' | 'size'>) {
  if (includes(file.name, 'panne')) {
    throw new ApiError(httpStatus.badGateway, undefined)
  }

  const owner = toPerson(user)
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

const canWrite = (access: DocumentAccess) => access !== 'read'
const isOwner = (access: DocumentAccess) => access === 'owner'

/** The document, when the access of the user is enough. */
function getDocument(
  user: Person,
  documentId: number,
  isEnough: (access: DocumentAccess) => boolean,
) {
  const document = find(readAll(user), { id: documentId })
  const access = document && getAccess(document, user.id)

  if (!document || !access || !isEnough(access)) {
    throw new ApiError(httpStatus.notFound, undefined)
  }

  return document
}

const saveDocument = (user: Person, document: StoredDocument) =>
  saveAll(
    user,
    map(readAll(user), (item) => (item.id === document.id ? document : item)),
  )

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

export function readSharing(user: Person, documentId: number): DocumentSharing {
  const { owner, shares } = getDocument(user, documentId, isOwner)

  return {
    owner,
    shares,
    candidates: reject(exampleColleagues, ({ id }) =>
      some(shares, { person: { id } }),
    ),
  }
}

/** Gives a colleague access to a document, or changes their right. */
export function saveShare(
  user: Person,
  documentId: number,
  personId: number,
  right: ShareRight,
) {
  const document = getDocument(user, documentId, isOwner)
  const { shares } = document
  const person = find(exampleColleagues, { id: personId })

  if (!person) {
    throw new ApiError(httpStatus.notFound, undefined)
  }

  saveDocument(user, {
    ...document,
    shares: some(shares, { person })
      ? map(shares, (share) =>
          share.person.id === personId ? { person, right } : share,
        )
      : [...shares, { person, right }],
  })
}

export function removeShare(
  user: Person,
  documentId: number,
  personId: number,
) {
  const document = getDocument(user, documentId, isOwner)

  saveDocument(user, {
    ...document,
    shares: reject(document.shares, { person: { id: personId } }),
  })
}
