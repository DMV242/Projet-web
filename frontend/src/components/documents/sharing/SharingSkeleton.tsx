import { map, range } from 'lodash-es'
import { Skeleton } from '@/components/ui/skeleton'

const PEOPLE = 2

export function SharingSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="sr-only">
        Chargement des accès…
      </p>
      <Skeleton className="mt-5 h-9 w-full" />
      {map(range(PEOPLE), (person) => (
        <div key={person} className="flex items-center gap-2.5">
          <Skeleton className="size-[30px] rounded-full" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="ml-auto h-6 w-20" />
        </div>
      ))}
    </div>
  )
}
