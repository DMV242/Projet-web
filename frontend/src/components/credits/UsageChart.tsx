import { cn } from 'cn'
import { includes, last, map, maxBy, reverse } from 'lodash-es'
import type { DayUsage } from '@/api/mocks/credits'
import { UsageBar } from '@/components/credits/UsageBar'
import { getTicks } from '@/lib/chartScale'
import { formatDay } from '@/lib/days'

const PERCENT = 100
// Beyond a week, the dates would overlap.
const MAX_LABELS = 7

interface UsageChartProps {
  // At least one day, oldest first.
  days: DayUsage[]
}

/** Credits of each day. The table next to it has the same values. */
export function UsageChart({ days }: UsageChartProps) {
  const highest = maxBy(days, 'credits')
  const today = last(days)
  const ticks = getTicks(highest?.credits ?? 0)
  const top = last(ticks) ?? 1
  const middle = Math.floor(days.length / 2)

  return (
    <div aria-hidden className="grid grid-cols-[auto_1fr] gap-x-2.5">
      <div className="flex h-[200px] flex-col justify-between text-right text-[11px] text-muted-foreground tabular-nums leading-none">
        {map(reverse([...ticks]), (tick) => (
          <span key={tick} className="-my-[5.5px]">
            {tick}
          </span>
        ))}
      </div>
      <div className="relative h-[200px]">
        {map(ticks, (tick) => (
          <span
            key={tick}
            style={{ bottom: `${(tick / top) * PERCENT}%` }}
            className={cn(
              'absolute inset-x-0 h-px bg-zinc-100',
              tick === 0 && 'bg-zinc-300',
            )}
          />
        ))}
        {highest?.credits === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-[13px] text-muted-foreground">
            Aucun crédit utilisé
          </p>
        )}
        <div className="relative flex h-full gap-0.5">
          {map(days, (day, index) => (
            <UsageBar
              key={day.date}
              day={day}
              index={index}
              height={(day.credits / top) * PERCENT}
              isToday={day === today}
              hasLabel={day === today || day === highest}
            />
          ))}
        </div>
      </div>
      {/* Same columns as the bars: each date is under its own. */}
      <div className="col-start-2 flex gap-0.5 pt-2 text-[11px] text-muted-foreground">
        {map(days, (day, index) => (
          <span key={day.date} className="flex min-w-0 flex-1 justify-center">
            {(days.length <= MAX_LABELS ||
              includes([0, middle, days.length - 1], index)) && (
              <span className="whitespace-nowrap">{formatDay(day.date)}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}
