import { map, range } from 'lodash-es'
import { Skeleton } from '@/components/ui/skeleton'

const FIELDS = 4

/** Shape of AcceptInvitationForm. */
export function InvitationSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="sr-only">
        Chargement de votre invitation…
      </p>
      <Skeleton className="h-16 rounded-xl" />
      {map(range(FIELDS), (field) => (
        <div key={field} className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9" />
        </div>
      ))}
      <Skeleton className="h-10" />
    </div>
  )
}
