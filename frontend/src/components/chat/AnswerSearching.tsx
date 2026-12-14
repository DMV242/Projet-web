import { Search } from 'lucide-react'
import { useDocumentCount } from '@/api/mocks/useDocumentCount'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/pluralize'

export function AnswerSearching() {
  const { data: count } = useDocumentCount()

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Search className="size-3.5" aria-hidden />
        {count === undefined
          ? 'Recherche dans vos documents…'
          : `Recherche dans ${pluralize(count, 'document')}…`}
      </p>
      <Skeleton className="h-2.5 w-[92%] bg-orange-100" />
      <Skeleton className="h-2.5 w-3/4 bg-orange-100" />
      <Skeleton className="h-2.5 w-1/2 bg-orange-100" />
    </div>
  )
}
