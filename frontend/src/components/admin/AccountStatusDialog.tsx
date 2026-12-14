import { useAdminUsersUpdate } from '@/api/generated'
import type { AdminUserResource } from '@/api/generated/schemas'
import { useRefreshPlatform } from '@/components/admin/useRefreshPlatform'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'

interface AccountStatusDialogProps {
  account: AdminUserResource
}

export function AccountStatusDialog({
  account: { id, name, is_active: isActive },
}: AccountStatusDialogProps) {
  const refresh = useRefreshPlatform()
  const { mutate, error, isPending, reset } = useAdminUsersUpdate({
    mutation: { onSuccess: refresh },
  })
  const label = isActive ? 'Désactiver' : 'Réactiver'

  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline" size="sm" aria-label={`${label} ${name}`}>
          {label}
        </Button>
      }
      title={`${label} le compte de ${name}`}
      description={
        isActive
          ? 'Son accès est coupé tout de suite. Rien n’est effacé, et vous pourrez réactiver le compte.'
          : 'Cette personne pourra se connecter de nouveau.'
      }
      confirmLabel={`${label} le compte`}
      error={error}
      isPending={isPending}
      onConfirm={() => mutate({ user: id, data: { is_active: !isActive } })}
      onReset={reset}
    />
  )
}
