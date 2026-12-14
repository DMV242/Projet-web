import type { MemberResource } from '@/api/generated/schemas'
import {
  getMemberStatus,
  type MemberStatus,
  memberStatusLabels,
} from '@/lib/memberStatus'
import { cn } from '@/lib/utils'

const colors: Record<MemberStatus, string> = {
  active: 'bg-emerald-500',
  unverified: 'bg-orange-500',
  disabled: 'bg-zinc-400',
}

interface MemberStatusDotProps {
  member: MemberResource
}

export function MemberStatusDot({ member }: MemberStatusDotProps) {
  const status = getMemberStatus(member)

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className={cn('size-[7px] rounded-full', colors[status])} />
      {memberStatusLabels[status]}
    </span>
  )
}
