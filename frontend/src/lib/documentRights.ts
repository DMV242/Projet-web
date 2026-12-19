import type { Permission } from '../api/generated/schemas/permission.zod.ts'
import type { Role } from '../api/generated/schemas/role.zod.ts'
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

interface Colleague {
  id: number
  role: Role
}

/** Open to the admins too: a deleted document can be restored. */
export const canTrash = (
  user: Account & Colleague,
  document: Pick<DocumentResource, 'access'>,
) =>
  canEdit(user, document) ||
  (canWriteDocuments(user) && user.role === 'org_admin')

/** There is no way back: a share in writing is not enough. */
export const canErase = (
  user: Colleague,
  { owner }: { owner: { id: number } },
) => user.role === 'org_admin' || user.id === owner.id
