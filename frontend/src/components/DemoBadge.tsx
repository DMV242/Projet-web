import { FlaskConical } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

/** On every page that uses src/api/mocks. Goes away with it. */
export function DemoBadge() {
  return (
    <Badge variant="muted">
      <FlaskConical aria-hidden />
      Données fictives
    </Badge>
  )
}
