import { map, range, take, upperFirst } from 'lodash-es'
import { createSearchParams, Link } from 'react-router'
import { useActivityLogsIndex } from '@/api/generated'
import { LoadError } from '@/components/LoadError'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { activityDescriptions } from '@/lib/activity'
import { formatDateTime } from '@/lib/formatDate'
import { paths } from '@/paths'

const SHOWN = 3

interface RecentActivityCardProps {
  memberId: number
}

export function RecentActivityCard({ memberId }: RecentActivityCardProps) {
  const { data, isError, refetch } = useActivityLogsIndex({ user_id: memberId })

  return (
    <section className="flex flex-col gap-3.5 rounded-[14px] border bg-card p-[18px] shadow-xs">
      <h2 className="font-semibold text-[15px] tracking-[-0.01em]">
        Dernières actions
      </h2>
      {!data && isError && <LoadError onRetry={refetch} />}
      {!data && !isError && (
        <>
          <p role="status" className="sr-only">
            Chargement des dernières actions…
          </p>
          {map(range(SHOWN), (line) => (
            <Skeleton key={line} className="h-9" />
          ))}
        </>
      )}
      {data?.data.length === 0 && (
        <p className="text-[13px] text-muted-foreground">
          Aucune action pour le moment.
        </p>
      )}
      {data && data.data.length > 0 && (
        <>
          <ul className="flex flex-col gap-3 text-[13px]">
            {map(take(data.data, SHOWN), (log) => (
              <li key={log.id} className="flex gap-2.5">
                <span className="mt-1.5 size-[7px] shrink-0 rounded-full bg-brand" />
                <div>
                  <p className="font-medium">
                    {upperFirst(activityDescriptions[log.action].text)}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {formatDateTime(log.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" size="sm" className="self-start">
            <Link
              to={{
                pathname: paths.activity,
                search: createSearchParams({
                  personne: String(memberId),
                }).toString(),
              }}
            >
              Voir dans le journal
            </Link>
          </Button>
        </>
      )}
    </section>
  )
}
