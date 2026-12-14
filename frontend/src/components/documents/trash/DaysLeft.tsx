import { cn } from 'cn'
import { Progress } from '@/components/ui/progress'
import { pluralize } from '@/lib/pluralize'
import { getDaysLeft, isEndingSoon, TRASH_DAYS } from '@/lib/trash'

const PERCENT = 100

interface DaysLeftProps {
  deletedAt: string
}

/** Time before the document is erased. Red on the last days. */
export function DaysLeft({ deletedAt }: DaysLeftProps) {
  const days = getDaysLeft(deletedAt)
  const isEnding = isEndingSoon(days)

  return (
    <div className="flex items-center gap-2.5">
      <Progress
        aria-hidden
        value={(days / TRASH_DAYS) * PERCENT}
        className={cn(
          'h-1.5 w-[100px] bg-zinc-100 *:data-[slot=progress-indicator]:bg-brand',
          isEnding && '*:data-[slot=progress-indicator]:bg-red-500',
        )}
      />
      <span
        className={cn(
          'whitespace-nowrap font-medium',
          isEnding && 'text-red-700',
        )}
      >
        {pluralize(days, 'jour')}
      </span>
    </div>
  )
}
