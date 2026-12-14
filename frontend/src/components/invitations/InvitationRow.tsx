import type { InvitationResource } from '@/api/generated/schemas'
import { LoadingButton } from '@/components/LoadingButton'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import { getTimeLeft } from '@/lib/expiration'
import { formatDate } from '@/lib/formatDate'
import { roleLabels } from '@/navigation'
import { type InvitationValues, invitationSchema } from '@/schemas/invitation'
import { useCurrentUser } from '@/session/useCurrentUser'

interface InvitationRowProps {
  invitation: InvitationResource
  isResending: boolean
  isCancelling: boolean
  onResend: (values: InvitationValues) => void
  onCancel: () => void
}

export function InvitationRow({
  invitation,
  isResending,
  isCancelling,
  onResend,
  onCancel,
}: InvitationRowProps) {
  const user = useCurrentUser()
  const { email, role } = invitation
  const timeLeft = getTimeLeft(invitation.expires_at)
  const canResend = user.role === 'org_admin' || role === 'member'

  return (
    <TableRow>
      <TableCell className="font-medium">{email}</TableCell>
      <TableCell>{roleLabels[role]}</TableCell>
      <TableCell className="text-muted-foreground">
        {formatDate(invitation.created_at)}
      </TableCell>
      <TableCell>
        {timeLeft ? (
          <Badge variant="muted">{timeLeft}</Badge>
        ) : (
          <Badge variant="destructive">Expirée</Badge>
        )}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-1.5">
          {canResend && (
            <LoadingButton
              variant="outline"
              size="sm"
              aria-label={`Renvoyer l’invitation de ${email}`}
              isPending={isResending}
              disabled={isCancelling}
              onClick={() => onResend(invitationSchema.parse({ email, role }))}
            >
              Renvoyer
            </LoadingButton>
          )}
          <LoadingButton
            variant="ghost"
            size="sm"
            className="text-red-700 hover:bg-red-50 hover:text-red-700"
            aria-label={`Annuler l’invitation de ${email}`}
            isPending={isCancelling}
            disabled={isResending}
            onClick={onCancel}
          >
            Annuler
          </LoadingButton>
        </div>
      </TableCell>
    </TableRow>
  )
}
