import { filter, map } from 'lodash-es'
import { Users } from 'lucide-react'
import { useMembersIndex } from '@/api/generated'
import { LoadError } from '@/components/LoadError'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'

const listFormat = new Intl.ListFormat('fr-FR')

/** Who will have to set up a second factor. Disabled accounts cannot log in anyway. */
export function MissingTwoFactorNote() {
  const { data: members, isError, refetch } = useMembersIndex()

  if (!members) {
    return isError ? (
      <LoadError onRetry={refetch} />
    ) : (
      <Skeleton className="h-12 rounded-[10px]" />
    )
  }

  const active = filter(members, 'is_active')
  const missing = filter(active, { two_factor_enabled: false })

  return (
    <Alert variant={missing.length > 0 ? 'warning' : 'success'} role="note">
      <Users aria-hidden />
      <AlertDescription>
        {missing.length > 0
          ? `Sans double authentification : ${pluralize(missing.length, 'membre')} sur ${active.length}. ${listFormat.format(map(missing, 'name'))}.`
          : 'Tous les membres actifs ont configuré la double authentification.'}
      </AlertDescription>
    </Alert>
  )
}
