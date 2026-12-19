import { keepPreviousData } from '@tanstack/react-query'
import { Download, Lock } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { useActivityLogsIndex } from '@/api/generated'
import { ActivityFilterBar } from '@/components/activity/ActivityFilterBar'
import { ActivityTable } from '@/components/activity/ActivityTable'
import { useExportActivity } from '@/components/activity/useExportActivity'
import { LoadingButton } from '@/components/LoadingButton'
import { PageHeader } from '@/components/PageHeader'
import { PaginatedList } from '@/components/PaginatedList'
import { RequestAlert } from '@/components/RequestAlert'
import {
  type ActivityFilters,
  getActivityParams,
  readActivityFilters,
} from '@/lib/activityFilters'

export function ActivityPage() {
  const [search, setSearch] = useSearchParams()
  const filters = readActivityFilters(search)
  const params = getActivityParams(filters)
  const activityExport = useExportActivity()
  const query = useActivityLogsIndex(params, {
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
        <div className="flex items-center gap-4">
          <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <Lock aria-hidden className="size-3.5" />
            Non modifiable
          </p>
          <LoadingButton
            variant="outline"
            isPending={activityExport.isPending}
            disabled={!query.data?.meta.total}
            onClick={() => activityExport.mutate(params)}
          >
            <span className="flex items-center gap-2">
              <Download aria-hidden />
              Exporter
            </span>
          </LoadingButton>
        </div>
      </PageHeader>
      <RequestAlert error={activityExport.error} />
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
