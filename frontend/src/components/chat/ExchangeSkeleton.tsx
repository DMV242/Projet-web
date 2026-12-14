import { Skeleton } from '@/components/ui/skeleton'

/** Stands for a question and its answer while a conversation opens. */
export function ExchangeSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement de la conversation"
      className="mx-auto flex min-h-0 w-full max-w-[820px] flex-1 flex-col gap-5 px-4 py-6 sm:px-7"
    >
      <Skeleton className="h-11 w-3/5 self-end rounded-2xl" />
      <div className="flex gap-3">
        <Skeleton className="size-[30px] rounded-[9px]" />
        <div className="flex flex-1 flex-col gap-3 pt-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-16 w-1/2 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
