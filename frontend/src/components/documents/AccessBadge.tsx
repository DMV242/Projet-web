import type { DocumentAccess } from '@/api/mocks/document'
import { Badge } from '@/components/ui/badge'
import { accessLabels } from '@/lib/documentRights'

const variants = { owner: 'dark', write: 'warning', read: 'muted' } as const

interface AccessBadgeProps {
  access: DocumentAccess
}

export function AccessBadge({ access }: AccessBadgeProps) {
  return <Badge variant={variants[access]}>{accessLabels[access]}</Badge>
}
