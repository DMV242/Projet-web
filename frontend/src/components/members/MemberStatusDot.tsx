import { StatusDot } from '@/components/StatusDot'
import {
  type AccountState,
  getMemberStatus,
  memberStatusLabels,
} from '@/lib/memberStatus'

const colors = {
  active: 'success',
  unverified: 'warning',
  disabled: 'muted',
} as const

interface MemberStatusDotProps {
  member: AccountState
}

export function MemberStatusDot({ member }: MemberStatusDotProps) {
  const status = getMemberStatus(member)

  return (
    <StatusDot color={colors[status]}>{memberStatusLabels[status]}</StatusDot>
  )
}
