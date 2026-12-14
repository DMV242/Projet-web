import { cn } from 'cn'
import type { DayUsage } from '@/api/mocks/credits'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatLongDay } from '@/lib/days'
import { pluralize } from '@/lib/pluralize'

// The bars rise one after the other, in milliseconds.
const BAR_DELAY = 10

interface UsageBarProps {
  day: DayUsage
  // Place of the day, from the left.
  index: number
  // In percent of the chart.
  height: number
  isToday: boolean
  // Only for the days that matter: the others have their tooltip.
  hasLabel: boolean
}

export function UsageBar({
  day: { date, credits },
  index,
  height,
  isToday,
  hasLabel,
}: UsageBarProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* The whole column reacts, not only the bar. */}
        <div className="group/bar flex h-full min-w-0 flex-1 flex-col items-center justify-end">
          {hasLabel && credits > 0 && (
            <span className="animate-appear pb-1 font-semibold text-xs leading-none">
              {credits}
            </span>
          )}
          <div
            style={{
              height: `${height}%`,
              animationDelay: `${index * BAR_DELAY}ms`,
            }}
            className={cn(
              'w-full max-w-6 origin-bottom animate-grow rounded-t-[4px] bg-zinc-300 transition-colors group-hover/bar:bg-zinc-400',
              isToday && 'bg-brand group-hover/bar:bg-primary',
            )}
          />
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <strong>{pluralize(credits, 'crédit')}</strong> {formatLongDay(date)}
      </TooltipContent>
    </Tooltip>
  )
}
