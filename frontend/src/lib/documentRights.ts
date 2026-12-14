import type { Permission } from '../api/generated/schemas/permission.zod.ts'
import type { DocumentResource } from '../api/mocks/document.ts'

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
