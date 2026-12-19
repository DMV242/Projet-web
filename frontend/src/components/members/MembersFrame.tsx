import { compact } from 'lodash-es'
import { Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useInvitationsIndex, useMembersIndex } from '@/api/generated'
import { PageHeader } from '@/components/PageHeader'
import { PageTab } from '@/components/PageTab'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'
import { tabState } from '@/lib/tabState'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

interface MembersFrameProps {
  // Shown on the right of the tabs.
  toolbar?: ReactNode
  children: ReactNode
}

/** Title, tabs and card shared by the members and the invitations. */
export function MembersFrame({ toolbar, children }: MembersFrameProps) {
  const canInvite = useCurrentUser().permissions.includes('members.write')
  const { data: members, isError } = useMembersIndex()
  const { data: invitations } = useInvitationsIndex({
    query: { enabled: canInvite },
  })
  const counts = [
    members && pluralize(members.length, 'membre'),
    invitations && `${pluralize(invitations.length, 'invitation')} en attente`,
  ]

  return (
    <>
      <PageHeader
        title="Membres"
        description={
          members || isError ? (
            compact(counts).join(' · ')
          ) : (
            <Skeleton className="h-5 w-24" />
          )
        }
      >
        {canInvite && (
          <Button asChild>
            <Link to={paths.invitations} state={tabState}>
              <Plus aria-hidden />
              Inviter un membre
            </Link>
          </Button>
        )}
      </PageHeader>
      <section
        data-slot="page-frame"
        className="rounded-[14px] border bg-card px-4 pt-3.5 pb-1.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2">
          {canInvite ? (
            <nav
              aria-label="Membres et invitations"
              className="inline-flex gap-0.5 rounded-[10px] bg-zinc-100 p-[3px]"
            >
              <PageTab to={paths.members}>
                Membres
                <span className="text-muted-foreground">{members?.length}</span>
              </PageTab>
              <PageTab to={paths.invitations}>
                Invitations
                <span className="text-muted-foreground">
                  {invitations?.length}
                </span>
              </PageTab>
            </nav>
          ) : (
            <span />
          )}
          {toolbar}
        </div>
        {children}
      </section>
    </>
  )
}
