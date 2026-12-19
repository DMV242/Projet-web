import { Skeleton } from '@/components/ui/skeleton'

/** Shape of the page of a document. */
export function DocumentSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Chargement du document…
      </p>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-8 w-72 max-w-full" />
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <Skeleton className="h-72 min-w-0 flex-[2_1_420px] rounded-[14px]" />
        <Skeleton className="h-60 min-w-0 flex-[1_1_280px] rounded-[14px]" />
      </div>
    </>
  )
}
