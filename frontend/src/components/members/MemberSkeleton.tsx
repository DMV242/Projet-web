import { Skeleton } from '@/components/ui/skeleton'

/** Shape of the page of an account. */
export function MemberSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Chargement du compte…
      </p>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center gap-3.5">
          <Skeleton className="size-[52px] rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
      </div>
      <Skeleton className="h-96 w-full max-w-3xl rounded-[14px]" />
    </>
  )
}
