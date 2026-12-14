import { Link } from 'react-router'
import type { MemberResource } from '@/api/generated/schemas'
import { InitialsAvatar } from '@/components/InitialsAvatar'
import { DeleteMemberDialog } from '@/components/members/DeleteMemberDialog'
import { MemberStatusButton } from '@/components/members/MemberStatusButton'
import { ResetTwoFactorDialog } from '@/components/members/ResetTwoFactorDialog'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/formatDate'
import { getMemberStatus, memberStatusLabels } from '@/lib/memberStatus'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

const badges = {
  active: 'success',
  unverified: 'warning',
  disabled: 'muted',
} as const

interface MemberHeaderProps {
  member: MemberResource
  canManage: boolean
}

export function MemberHeader({ member, canManage }: MemberHeaderProps) {
  const user = useCurrentUser()
  const status = getMemberStatus(member)

  return (
    <div className="flex flex-col gap-3">
      <nav
        aria-label="Fil d’Ariane"
        className="text-[13px] text-muted-foreground"
      >
        <Link to={paths.members} className="hover:underline">
          Membres
        </Link>
        <span aria-hidden="true"> › </span>
        <span aria-current="page" className="text-foreground">
          {member.name}
        </span>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <InitialsAvatar
            name={member.name}
            variant="strong"
            className="size-[52px] text-lg"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-semibold text-2xl tracking-[-0.025em]">
                {member.name}
              </h1>
              <Badge variant={badges[status]}>
                {memberStatusLabels[status]}
              </Badge>
            </div>
            <p className="mt-0.5 break-words text-[13px] text-muted-foreground">
              {`${member.email} · membre depuis le ${formatDate(member.created_at)}`}
            </p>
          </div>
        </div>
        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            {user.role === 'org_admin' && member.two_factor_enabled && (
              <ResetTwoFactorDialog member={member} />
            )}
            <MemberStatusButton member={member} />
            <DeleteMemberDialog member={member} />
          </div>
        )}
      </div>
    </div>
  )
}
