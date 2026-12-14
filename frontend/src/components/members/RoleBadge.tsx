import type { Role } from '@/api/generated/schemas'
import { Badge } from '@/components/ui/badge'

interface RoleBadgeProps {
  role: Role
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return role === 'member' ? (
    <Badge variant="muted">Membre</Badge>
  ) : (
    <Badge variant="dark">Admin</Badge>
  )
}
