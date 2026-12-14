import { map, sumBy, upperFirst } from 'lodash-es'
import { ChartColumn, Table2 } from 'lucide-react'
import { useState } from 'react'
import type { CreditUsage } from '@/api/mocks/credits'
import { UsageChart } from '@/components/credits/UsageChart'
import { UsageTable } from '@/components/credits/UsageTable'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { getMonthDays, getWeekDays } from '@/lib/creditUsage'
import { formatDay, formatMonth } from '@/lib/days'
import { pluralize } from '@/lib/pluralize'

const ITEM =
  'h-[26px] rounded-[7px] px-3 text-[13px] text-zinc-600 data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm'

interface UsageCardProps {
  usage: CreditUsage
}

export function UsageCard({ usage: { days, members } }: UsageCardProps) {
  const [period, setPeriod] = useState('month')
  const [isTable, setIsTable] = useState(false)
  const shown = period === 'week' ? getWeekDays(days) : getMonthDays(days)
  const first = shown[0].date

  return (
    <section
      aria-labelledby="usage-title"
      className="flex min-w-0 flex-[3_1_440px] flex-col gap-4 rounded-[14px] border bg-card p-[18px] shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="usage-title" className="font-semibold text-[15px]">
            Consommation par jour
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {period === 'week'
              ? `Depuis le ${formatDay(first)}`
              : upperFirst(formatMonth(first))}
            {` · ${pluralize(sumBy(shown, 'credits'), 'crédit')}`}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsTable(!isTable)}
          >
            {isTable ? <ChartColumn aria-hidden /> : <Table2 aria-hidden />}
            {isTable ? 'Graphique' : 'Tableau'}
          </Button>
          <ToggleGroup
            type="single"
            aria-label="Période"
            spacing={0.5}
            value={period}
            // Empty when the active choice is clicked again.
            onValueChange={(value) => value && setPeriod(value)}
            className="rounded-[10px] bg-zinc-100 p-[3px]"
          >
            <ToggleGroupItem value="week" className={ITEM}>
              7 jours
            </ToggleGroupItem>
            <ToggleGroupItem value="month" className={ITEM}>
              Mois
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      {isTable ? (
        <UsageTable days={shown} />
      ) : (
        // Another period is another chart: its bars rise again.
        <UsageChart key={period} days={shown} />
      )}
      <div className="border-zinc-100 border-t pt-3">
        <h3 className="font-medium text-[13px] text-muted-foreground">
          Par membre, ce mois
        </h3>
        {members.length === 0 && (
          <p className="py-2 text-[13px]">
            Personne n’a encore posé de question ce mois-ci.
          </p>
        )}
        <ul className="text-[13px]">
          {map(members, ({ id, name, credits }) => (
            <li key={id} className="flex justify-between gap-4 py-2">
              <span className="min-w-0 truncate">{name}</span>
              <span className="shrink-0 font-semibold">
                {pluralize(credits, 'crédit')}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
