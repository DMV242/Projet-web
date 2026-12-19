import { useAdminUsersDestroy } from '@/api/generated'
import type { AdminUserResource } from '@/api/generated/schemas'
import { useRefreshPlatform } from '@/components/admin/useRefreshPlatform'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'

interface DeleteAccountDialogProps {
  account: AdminUserResource
}

export function DeleteAccountDialog({
  account: { id, name },
}: DeleteAccountDialogProps) {
  const refresh = useRefreshPlatform()
  const { mutate, error, isPending, reset } = useAdminUsersDestroy({
    mutation: { onSuccess: refresh },
  })

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Supprimer ${name}`}
          className="text-red-700 hover:bg-red-50 hover:text-red-700"
        >
          Supprimer
        </Button>
      }
      title={`Supprimer le compte de ${name}`}
      description="Son nom, son e-mail et ses accès sont effacés pour toujours. Si c’est le seul compte de son entreprise, l’entreprise est désactivée."
      confirmLabel="Supprimer le compte"
      variant="destructive"
      error={error}
      isPending={isPending}
      onConfirm={() => mutate({ user: id })}
      onReset={reset}
    />
  )
}
