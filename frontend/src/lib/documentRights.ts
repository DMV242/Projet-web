import type { Permission } from '../api/generated/schemas/permission.zod.ts'
import type { DocumentAccess, DocumentResource } from '../api/mocks/document.ts'

export const accessLabels: Record<DocumentAccess, string> = {
  owner: 'Propriétaire',
  write: 'Écriture',
  read: 'Lecture',
}

interface Account {
  permissions: Permission[]
}

export const canWriteDocuments = ({ permissions }: Account) =>
  permissions.includes('documents.write')

/** Needs the right given by the company, and the access to this document. */
export const canEdit = (
  user: Account,
  { access }: Pick<DocumentResource, 'access'>,
) => canWriteDocuments(user) && access !== 'read'

export const canShare = (
  user: Account,
  { access }: Pick<DocumentResource, 'access'>,
) => canWriteDocuments(user) && access === 'owner'
