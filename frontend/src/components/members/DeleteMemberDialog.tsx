import { useNavigate } from 'react-router'
import { useMembersDestroy } from '@/api/generated'
import type { MemberResource } from '@/api/generated/schemas'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useRefreshMembers } from '@/components/members/useRefreshMembers'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'

interface DeleteMemberDialogProps {
  member: MemberResource
}

export function DeleteMemberDialog({ member }: DeleteMemberDialogProps) {
  const navigate = useNavigate()
  const refreshMembers = useRefreshMembers()
  const { mutate, error, isPending, reset } = useMembersDestroy({
    mutation: {
      onSuccess: async () => {
        // Leave first: this page no longer exists.
        await navigate(paths.members)
        await refreshMembers()
      },
    },
  })

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="ghost"
          className="text-red-700 hover:bg-red-50 hover:text-red-700"
        >
          Supprimer
        </Button>
      }
      title={`Supprimer le compte de ${member.name}`}
      description="Son nom, son e-mail et ses accès sont effacés pour toujours. Pour un départ temporaire, désactivez plutôt le compte."
      confirmLabel="Supprimer le compte"
      variant="destructive"
      error={error}
      isPending={isPending}
      onConfirm={() => mutate({ user: member.id })}
      onReset={reset}
    />
  )
}
