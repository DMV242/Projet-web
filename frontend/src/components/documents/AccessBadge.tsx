import type { DocumentAccess } from '@/api/mocks/document'
import { Badge } from '@/components/ui/badge'

const labels: Record<DocumentAccess, string> = {
  owner: 'Propriétaire',
  write: 'Écriture',
  read: 'Lecture',
}

interface AccessBadgeProps {
  access: DocumentAccess
}

export function AccessBadge({ access }: AccessBadgeProps) {
  return (
    <Badge variant={access === 'write' ? 'warning' : 'muted'}>
      {labels[access]}
    </Badge>
  )
}
