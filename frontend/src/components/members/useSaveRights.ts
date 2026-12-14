import { useMutation } from '@tanstack/react-query'
import { membersPermissions, membersUpdate } from '@/api/generated'
import type { MemberResource, Permission } from '@/api/generated/schemas'
import { useRefreshMembers } from '@/components/members/useRefreshMembers'
import { useCurrentUser } from '@/session/useCurrentUser'
import { useRefreshCurrentUser } from '@/session/useRefreshCurrentUser'

export interface RightsValues {
  role: 'member' | 'org_admin'
  permissions: Permission[]
}

/** Saves the role first: going back to member gives the default rights. */
export function useSaveRights(member: MemberResource) {
  const user = useCurrentUser()
  const refreshMembers = useRefreshMembers()
  const refreshCurrentUser = useRefreshCurrentUser()

  return useMutation({
    mutationFn: async ({ role, permissions }: RightsValues) => {
      if (role !== member.role) {
        await membersUpdate(member.id, { role })
      }
      if (role === 'member') {
        await membersPermissions(member.id, { permissions })
      }
    },
    // After a failure too: the role may have changed before it.
    onSettled: () =>
      user.id === member.id ? refreshCurrentUser() : refreshMembers(),
  })
}
