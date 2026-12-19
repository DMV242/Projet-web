import { some } from 'lodash-es'
import type { Role } from '../api/generated/schemas/role.zod.ts'

interface Account {
  id: number
  role: Role
}

interface Member extends Account {
  is_active: boolean
}

/** Why this user cannot do everything on this account. The API checks it too. */
export type MemberLimit = 'admin_only' | 'last_admin' | 'own_account'

export function getMemberLimit(
  user: Account,
  member: Member,
  members: Member[],
): MemberLimit | undefined {
  if (user.role !== 'org_admin' && member.role === 'org_admin') {
    return 'admin_only'
  }

  const hasOtherAdmin = some(
    members,
    ({ id, role, is_active }) =>
      id !== member.id && role === 'org_admin' && is_active,
  )

  if (member.role === 'org_admin' && !hasOtherAdmin) {
    return 'last_admin'
  }

  return user.id === member.id ? 'own_account' : undefined
}
