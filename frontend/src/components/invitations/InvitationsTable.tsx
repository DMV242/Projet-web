import { AnimatePresence } from 'framer-motion'
import { map } from 'lodash-es'
import { useInvitationsDestroy, useInvitationsStore } from '@/api/generated'
import type { InvitationResource } from '@/api/generated/schemas'
import { InvitationRow } from '@/components/invitations/InvitationRow'
import { useRefreshInvitations } from '@/components/invitations/useRefreshInvitations'
import { RefusalAlert } from '@/components/RefusalAlert'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface InvitationsTableProps {
  invitations: InvitationResource[]
}

export function InvitationsTable({ invitations }: InvitationsTableProps) {
  const mutation = { onSettled: useRefreshInvitations() }
  const resend = useInvitationsStore({ mutation })
  const cancel = useInvitationsDestroy({ mutation })

  return (
    <>
      <RefusalAlert error={resend.error ?? cancel.error} />
      <Table className="min-w-[720px]">
        <TableHeader>
          <TableRow>
            <TableHead>E-mail</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead>Envoyée le</TableHead>
            <TableHead>Expiration</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AnimatePresence initial={false}>
            {map(invitations, (invitation) => (
              <InvitationRow
                key={invitation.id}
                invitation={invitation}
                isResending={
                  resend.isPending &&
                  resend.variables.data.email === invitation.email
                }
                isCancelling={
                  cancel.isPending &&
                  cancel.variables.invitation === invitation.id
                }
                onResend={(data) => {
                  cancel.reset()
                  resend.mutate({ data })
                }}
                onCancel={() => {
                  resend.reset()
                  cancel.mutate({ invitation: invitation.id })
                }}
              />
            ))}
          </AnimatePresence>
        </TableBody>
      </Table>
    </>
  )
}
