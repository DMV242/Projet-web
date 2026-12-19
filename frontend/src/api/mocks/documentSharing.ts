import { find, map, reject, some } from 'lodash-es'
import { ApiError } from '../error.ts'
import { httpStatus } from '../httpStatus.ts'
import type { DocumentSharing, Person, ShareRight } from './document.ts'
import { getDocument, isOwner, saveDocument } from './documentStorage.ts'
import { exampleColleagues } from './exampleDocuments.ts'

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
