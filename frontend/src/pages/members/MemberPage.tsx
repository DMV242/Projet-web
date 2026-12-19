import { find } from 'lodash-es'
import { useParams } from 'react-router'
import { useMembersIndex } from '@/api/generated'
import { LoadError } from '@/components/LoadError'
import { MemberHeader } from '@/components/members/MemberHeader'
import { MemberLimitAlert } from '@/components/members/MemberLimitAlert'
import { MemberSkeleton } from '@/components/members/MemberSkeleton'
import { RecentActivityCard } from '@/components/members/RecentActivityCard'
import { RightsCard } from '@/components/members/RightsCard'
import { getMemberLimit } from '@/lib/memberLimit'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { useCurrentUser } from '@/session/useCurrentUser'

export function MemberPage() {
  const user = useCurrentUser()
  const { memberId } = useParams()
  const { data: members, isError, refetch } = useMembersIndex()

  if (!members) {
    return isError ? <LoadError onRetry={refetch} /> : <MemberSkeleton />
  }

  const member = find(members, ({ id }) => String(id) === memberId)

  if (!member) {
    return <NotFoundPage />
  }

  const canManage = user.permissions.includes('members.write')
  const canReadLogs = user.permissions.includes('logs.read')
  const limit = getMemberLimit(user, member, members)

  return (
    <>
      <title>{`${member.name} · Nexora`}</title>
      <MemberHeader member={member} canManage={canManage && !limit} />
      <div className="flex flex-wrap items-start gap-4">
        {/* A fresh form for each account. */}
        <RightsCard
          key={member.id}
          member={member}
          isEditable={user.role === 'org_admin' && limit !== 'last_admin'}
        />
        {(canReadLogs || (canManage && limit)) && (
          <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
            {canManage && limit && <MemberLimitAlert limit={limit} />}
            {canReadLogs && <RecentActivityCard memberId={member.id} />}
          </div>
        )}
      </div>
    </>
  )
}
