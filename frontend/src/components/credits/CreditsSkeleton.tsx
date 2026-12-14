import { map, range } from 'lodash-es'
import { Skeleton } from '@/components/ui/skeleton'

const CARDS = 4

/** Shape of the page of the credits. */
export function CreditsSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Chargement des crédits…
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-3.5">
        {map(range(CARDS), (card) => (
          <Skeleton key={card} className="h-[118px] rounded-[14px]" />
        ))}
      </div>
      <Skeleton className="h-[440px] w-full rounded-[14px]" />
    </>
  )
}
