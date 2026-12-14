import { keepPreviousData } from '@tanstack/react-query'
import { Lock } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { useActivityLogsIndex } from '@/api/generated'
import { ActivityFilterBar } from '@/components/activity/ActivityFilterBar'
import { ActivityTable } from '@/components/activity/ActivityTable'
import { PageHeader } from '@/components/PageHeader'
import { PaginatedList } from '@/components/PaginatedList'
import {
  type ActivityFilters,
  getActivityParams,
  readActivityFilters,
} from '@/lib/activityFilters'

export function ActivityPage() {
  const [search, setSearch] = useSearchParams()
  const filters = readActivityFilters(search)
  const query = useActivityLogsIndex(getActivityParams(filters), {
    query: { placeholderData: keepPreviousData },
  })

  const change = (name: keyof ActivityFilters, value: string) =>
    setSearch((previous) => {
      const next = new URLSearchParams(previous)
      // Another filter gives another list: back to its first page.
      next.delete('page')
      next.delete(name)

      if (value) {
        next.set(name, value)
      }

      return next
    })

  return (
    <>
      <title>Journal d’activité · Nexora</title>
      <PageHeader
        title="Journal d’activité"
        description="Lecture seule · conservé 12 mois"
      >
        <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
          <Lock aria-hidden className="size-3.5" />
          Non modifiable
        </p>
      </PageHeader>
      <section className="rounded-[14px] border bg-card px-4 pt-3.5 pb-1.5 shadow-xs">
        <ActivityFilterBar
          filters={filters}
          onChange={change}
          onReset={() => setSearch({})}
        />
        <PaginatedList
          query={query}
          item="événement"
          loadingLabel="Chargement du journal…"
          emptyText="Aucun événement pour ces filtres."
          onPageChange={(page) => change('page', String(page))}
        >
          {(logs) => <ActivityTable logs={logs} />}
        </PaginatedList>
      </section>
    </>
  )
}
