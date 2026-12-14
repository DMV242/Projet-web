import { useAdminOrganizationsUpdate } from '@/api/generated'
import type { AdminOrganizationResource } from '@/api/generated/schemas'
import { useRefreshPlatform } from '@/components/admin/useRefreshPlatform'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { pluralize } from '@/lib/pluralize'

interface OrganizationStatusDialogProps {
  organization: AdminOrganizationResource
}

export function OrganizationStatusDialog({
  organization: { id, name, is_active: isActive, members_count: count },
}: OrganizationStatusDialogProps) {
  const refresh = useRefreshPlatform()
  const { mutate, error, isPending, reset } = useAdminOrganizationsUpdate({
    mutation: { onSuccess: refresh },
  })
  const label = isActive ? 'Désactiver' : 'Réactiver'

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="outline"
          size="sm"
          aria-label={`${label} ${name}`}
          className={isActive ? 'text-red-700 hover:text-red-700' : ''}
        >
          {label}
        </Button>
      }
      title={`${label} ${name}`}
      description={
        isActive
          ? `L’accès est coupé tout de suite : ${pluralize(count, 'membre')} concerné${count > 1 ? 's' : ''}. Aucune donnée n’est effacée, et vous pourrez réactiver l’entreprise.`
          : 'Ses membres retrouvent leur accès, sauf ceux dont le compte est désactivé.'
      }
      confirmLabel={`${label} l’entreprise`}
      variant={isActive ? 'destructive' : undefined}
      error={error}
      isPending={isPending}
      onConfirm={() =>
        mutate({ organization: id, data: { is_active: !isActive } })
      }
      onReset={reset}
    />
  )
}
