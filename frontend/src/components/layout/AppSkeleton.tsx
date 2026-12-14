import { map, range } from 'lodash-es'
import { PAGE_BACKGROUND } from '@/components/layout/background'
import { Skeleton } from '@/components/ui/skeleton'

const MENU_ENTRIES = 7

/** Shape of AppLayout, shown while the session loads. */
export function AppSkeleton() {
  return (
    <div className="flex min-h-svh">
      <p role="status" className="sr-only">
        Chargement de votre espace…
      </p>
      <div className="hidden w-60 shrink-0 flex-col gap-3.5 border-r bg-sidebar p-3 pt-3.5 md:flex">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-12 rounded-[10px]" />
        <div className="flex flex-col gap-2 pt-3">
          {map(range(MENU_ENTRIES), (entry) => (
            <Skeleton key={entry} className="h-7" />
          ))}
        </div>
      </div>
      <div className={`flex min-w-0 flex-1 flex-col ${PAGE_BACKGROUND}`}>
        <div className="flex h-16 items-center justify-between gap-4 border-zinc-200/70 border-b bg-white/55 px-4 md:px-7">
          <Skeleton className="h-9 w-full max-w-[300px]" />
          <Skeleton className="size-9 shrink-0" />
        </div>
        <div className="flex w-full max-w-[1240px] flex-col gap-5 px-4 pt-5 pb-9 md:px-7">
          <Skeleton className="h-8 w-56 max-w-full" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}
