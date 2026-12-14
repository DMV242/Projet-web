import type { ReactNode } from 'react'
import { LoadError } from '@/components/LoadError'
import { Pagination, type PaginationMeta } from '@/components/Pagination'
import { TableEmpty } from '@/components/TableEmpty'
import { TableSkeleton } from '@/components/TableSkeleton'
import { cn } from '@/lib/utils'

interface PaginatedListProps<Item> {
  // Query with `placeholderData: keepPreviousData`: the page stays until the next one is there.
  query: {
    data?: { data: Item[]; meta: PaginationMeta }
    isError: boolean
    isPlaceholderData: boolean
    refetch: () => void
  }
  // Word for one line, in the singular.
  item: string
  loadingLabel: string
  emptyText: string
  onPageChange: (page: number) => void
  // The table of the lines.
  children: (items: Item[]) => ReactNode
}

/** A list of the API with its loading, its error and its pages. */
export function PaginatedList<Item>({
  query: { data, isError, isPlaceholderData, refetch },
  item,
  loadingLabel,
  emptyText,
  onPageChange,
  children,
}: PaginatedListProps<Item>) {
  if (!data) {
    return isError ? (
      <LoadError onRetry={refetch} />
    ) : (
      <TableSkeleton label={loadingLabel} />
    )
  }

  return (
    <>
      <div
        aria-busy={isPlaceholderData}
        className={cn('transition-opacity', isPlaceholderData && 'opacity-50')}
      >
        {children(data.data)}
      </div>
      {data.data.length === 0 && <TableEmpty>{emptyText}</TableEmpty>}
      <Pagination
        meta={data.meta}
        item={item}
        isPending={isPlaceholderData}
        onChange={onPageChange}
      />
    </>
  )
}
