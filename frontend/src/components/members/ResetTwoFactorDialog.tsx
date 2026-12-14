import { RefreshCw } from 'lucide-react'
import { useMembersTwoFactorDestroy } from '@/api/generated'
import type { MemberResource } from '@/api/generated/schemas'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useRefreshMembers } from '@/components/members/useRefreshMembers'
import { Button } from '@/components/ui/button'

interface ResetTwoFactorDialogProps {
  member: MemberResource
}

export function ResetTwoFactorDialog({ member }: ResetTwoFactorDialogProps) {
  const refreshMembers = useRefreshMembers()
  const { mutate, error, isPending, reset } = useMembersTwoFactorDestroy({
    mutation: { onSuccess: refreshMembers },
  })

  return (
    <ConfirmDialog
      trigger={
        <Button variant="outline">
          <RefreshCw aria-hidden />
          Réinitialiser la 2FA
        </Button>
      }
      title="Réinitialiser la double authentification"
      description={`${member.name} se connectera avec son mot de passe seul, puis pourra configurer une nouvelle application. À faire après la perte du téléphone et des codes de secours.`}
      confirmLabel="Réinitialiser"
      error={error}
      isPending={isPending}
      onConfirm={() => mutate({ user: member.id })}
      onReset={reset}
    />
  )
}
