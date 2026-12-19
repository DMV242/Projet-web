import { map, range } from 'lodash-es'
import { Skeleton } from '@/components/ui/skeleton'

const ROWS = 5

interface TableSkeletonProps {
  label: string
}

/** Shape of a table, shown while its lines load. */
export function TableSkeleton({ label }: TableSkeletonProps) {
  return (
    <div className="flex flex-col">
      <p role="status" className="sr-only">
        {label}
      </p>
      {map(range(ROWS), (row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-zinc-100 border-b px-3 py-3"
        >
          <Skeleton className="size-[30px] shrink-0 rounded-full" />
          <Skeleton className="h-4 w-40 max-w-full" />
          <Skeleton className="hidden h-4 flex-1 sm:block" />
          <Skeleton className="h-5 w-16 shrink-0" />
        </div>
      ))}
    </div>
  )
}
