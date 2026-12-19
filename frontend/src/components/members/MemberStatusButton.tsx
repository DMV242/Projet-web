import { useMembersUpdate } from '@/api/generated'
import type { MemberResource } from '@/api/generated/schemas'
import { LoadingButton } from '@/components/LoadingButton'
import { useRefreshMembers } from '@/components/members/useRefreshMembers'
import { RefusalAlert } from '@/components/RefusalAlert'

interface MemberStatusButtonProps {
  member: MemberResource
}

/** No confirmation: the same button undoes it, without losing anything. */
export function MemberStatusButton({ member }: MemberStatusButtonProps) {
  const refreshMembers = useRefreshMembers()
  const { mutate, error, isPending } = useMembersUpdate({
    mutation: { onSuccess: refreshMembers },
  })

  return (
    <>
      <RefusalAlert error={error} />
      <LoadingButton
        variant="outline"
        className={member.is_active ? 'text-red-700 hover:text-red-700' : ''}
        isPending={isPending}
        onClick={() =>
          mutate({ user: member.id, data: { is_active: !member.is_active } })
        }
      >
        {member.is_active ? 'Désactiver le compte' : 'Réactiver le compte'}
      </LoadingButton>
    </>
  )
}
