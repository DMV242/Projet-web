import { LoadingButton } from '@/components/LoadingButton'
import { Button } from '@/components/ui/button'
import { pluralize } from '@/lib/pluralize'

// Given by every paginated list of the API.
export interface PaginationMeta {
  current_page: number
  last_page: number
  from: number | null
  to: number | null
  total: number
}

interface PaginationProps {
  meta: PaginationMeta
  // Word for one line, in the singular.
  item: string
  isPending: boolean
  onChange: (page: number) => void
}

export function Pagination({
  meta: { current_page: page, last_page: lastPage, from, to, total },
  item,
  isPending,
  onChange,
}: PaginationProps) {
  // Past the last page, for example once its only line is deleted.
  if (page > lastPage) {
    return (
      <div className="flex justify-center pb-3">
        <Button variant="outline" size="sm" onClick={() => onChange(lastPage)}>
          Revenir à la dernière page
        </Button>
      </div>
    )
  }

  if (total === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-3 text-[13px] text-muted-foreground">
      <p>
        {from} à {to} sur {pluralize(total, item)}
      </p>
      {lastPage > 1 && (
        <nav aria-label="Pages" className="flex gap-1.5">
          <LoadingButton
            variant="outline"
            size="sm"
            isPending={isPending}
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
          >
            Précédent
          </LoadingButton>
          <LoadingButton
            variant="outline"
            size="sm"
            isPending={isPending}
            disabled={page === lastPage}
            onClick={() => onChange(page + 1)}
          >
            Suivant
          </LoadingButton>
        </nav>
      )}
    </div>
  )
}
