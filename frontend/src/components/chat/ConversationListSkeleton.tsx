import { Skeleton } from '@/components/ui/skeleton'

export function ConversationListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement des conversations"
      className="flex flex-col gap-4 px-2.5 py-2"
    >
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-4/5" />
      <Skeleton className="h-3.5 w-11/12" />
    </div>
  )
}
