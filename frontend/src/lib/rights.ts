import { compact, difference, union } from 'lodash-es'
import type { Permission } from '../api/generated/schemas/permission.zod.ts'

export interface RightsDomain {
  label: string
  description: string
  read: Permission
  // Absent when there is nothing to change, like the activity log.
  write?: Permission
}

export const rightsDomains: RightsDomain[] = [
  {
    label: 'Documents',
    description: 'Déposer, partager, mettre à la corbeille',
    read: 'documents.read',
    write: 'documents.write',
  },
  {
    label: 'Membres',
    description: 'Voir la liste ; inviter et modifier en écriture',
    read: 'members.read',
    write: 'members.write',
  },
  {
    label: 'Facturation',
    description: 'Crédits et factures ; achat en écriture',
    read: 'billing.read',
    write: 'billing.write',
  },
  {
    label: 'Journal',
    description: 'Consultation seule',
    read: 'logs.read',
  },
]

/** Given by the API to every new member, and to an admin who becomes one again. */
export const DEFAULT_RIGHTS: Permission[] = [
  'documents.read',
  'documents.write',
]

/** Writing needs reading: the two switches of a domain stay consistent. */
export function setRight(
  rights: Permission[],
  { read, write }: RightsDomain,
  right: Permission,
  isGranted: boolean,
): Permission[] {
  if (isGranted) {
    return union(rights, [read, right])
  }

  return difference(rights, right === read ? compact([read, write]) : [right])
}
