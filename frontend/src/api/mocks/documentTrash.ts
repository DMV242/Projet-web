import { filter, find, flatMap, orderBy, reject } from 'lodash-es'
import { canErase } from '../../lib/documentRights.ts'
import { getDaysLeft } from '../../lib/trash.ts'
import { ApiError } from '../error.ts'
import type { Role } from '../generated/schemas/role.zod.ts'
import { httpStatus } from '../httpStatus.ts'
import type { Person, StoredDocument, TrashedDocument } from './document.ts'
import {
  canWrite,
  getAccess,
  readAll,
  saveAll,
  saveDocument,
  toPerson,
} from './documentStorage.ts'

interface User extends Person {
  role: Role
}

/** An admin manages every document of the company, without reading them. */
function canManage(user: User, document: StoredDocument) {
  const access = getAccess(document, user.id)

  return user.role === 'org_admin' || (access !== undefined && canWrite(access))
}

function getManaged(user: User, documentId: number) {
  const document = find(readAll(user), { id: documentId })

  if (!document || !canManage(user, document)) {
    throw new ApiError(httpStatus.notFound, undefined)
  }

  return document
}

/** The documents that the user can restore, the last deleted first. */
export function readTrash(user: User): TrashedDocument[] {
  const managed = filter(readAll(user), (document) => canManage(user, document))
  const trashed = flatMap(managed, ({ id, title, owner, deletion }) =>
    deletion && getDaysLeft(deletion.at) > 0
      ? { id, title, owner, deleted_at: deletion.at, deleted_by: deletion.by }
      : [],
  )

  return orderBy(trashed, 'deleted_at', 'desc')
}

export const trashDocument = (user: User, documentId: number) =>
  saveDocument(user, {
    ...getManaged(user, documentId),
    deletion: { at: new Date().toISOString(), by: toPerson(user) },
  })

/** Puts a document back where it was, with its shares. */
export const restoreDocument = (user: User, documentId: number) =>
  saveDocument(user, { ...getManaged(user, documentId), deletion: null })

/** Nobody can get the document back after that. */
export function eraseDocument(user: User, documentId: number) {
  if (!canErase(user, getManaged(user, documentId))) {
    throw new ApiError(httpStatus.notFound, undefined)
  }

  saveAll(user, reject(readAll(user), { id: documentId }))
}
