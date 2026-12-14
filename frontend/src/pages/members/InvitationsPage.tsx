import { useInvitationsIndex } from '@/api/generated'
import { InvitationsTable } from '@/components/invitations/InvitationsTable'
import { InviteForm } from '@/components/invitations/InviteForm'
import { LoadError } from '@/components/LoadError'
import { MembersFrame } from '@/components/members/MembersFrame'
import { TableEmpty } from '@/components/TableEmpty'
import { TableSkeleton } from '@/components/TableSkeleton'
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage'
import { useCurrentUser } from '@/session/useCurrentUser'

export function InvitationsPage() {
  const canInvite = useCurrentUser().permissions.includes('members.write')
  const {
    data: invitations,
    isError,
    refetch,
  } = useInvitationsIndex({ query: { enabled: canInvite } })

  if (!canInvite) {
    return <ForbiddenPage />
  }

  return (
    <MembersFrame>
      <title>Invitations · Nexora</title>
      <InviteForm />
      {invitations && <InvitationsTable invitations={invitations} />}
      {invitations?.length === 0 && (
        <TableEmpty>Aucune invitation en attente.</TableEmpty>
      )}
      {!invitations &&
        (isError ? (
          <LoadError onRetry={refetch} />
        ) : (
          <TableSkeleton label="Chargement des invitations…" />
        ))}
    </MembersFrame>
  )
}
