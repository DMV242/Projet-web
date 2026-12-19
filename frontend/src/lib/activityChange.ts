import { compact, difference, flatMap, map } from 'lodash-es'
import { Permission } from '../api/generated/schemas/permission.zod.ts'
import { Role } from '../api/generated/schemas/role.zod.ts'
import { roleLabels } from '../navigation.ts'
import { rightsDomains } from './rights.ts'

interface Change {
  from: string[]
  to: string[]
}

const rightLabels = new Map<Permission, string>(
  flatMap(rightsDomains, ({ label, read, write }) =>
    compact([
      [read, `${label} en lecture`] as const,
      write && ([write, `${label} en écriture`] as const),
    ]),
  ),
)

const getRoleLabel = (code?: string) => {
  const { data } = Role.safeParse(code)

  return data && roleLabels[data]
}

const listRights = (prefix: string, codes: string[]) =>
  codes.length > 0 &&
  `${prefix} ${map(codes, (code) => {
    const { data } = Permission.safeParse(code)

    return (data && rightLabels.get(data)) ?? code
  }).join(', ')}`

/** "Membre → Admin d’entreprise", or the rights added and removed. */
export function describeChange({ from, to }: Change): string {
  const [previous, next] = [getRoleLabel(from[0]), getRoleLabel(to[0])]

  if (previous && next) {
    return `${previous} → ${next}`
  }

  return compact([
    listRights('Ajoutés :', difference(to, from)),
    listRights('Retirés :', difference(from, to)),
  ]).join(' · ')
}
