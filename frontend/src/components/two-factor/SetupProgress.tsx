import { map } from 'lodash-es'
import { cn } from '@/lib/utils'

const LABELS = ['1. Scanner', '2. Vérifier', '3. Codes de secours']

interface SetupProgressProps {
  // Starts at 1.
  current: number
}

export function SetupProgress({ current }: SetupProgressProps) {
  return (
    <ol className="flex gap-2">
      {map(LABELS, (label, index) => {
        const step = index + 1

        return (
          <li
            key={label}
            aria-current={step === current ? 'step' : undefined}
            className="flex flex-1 flex-col gap-1.5"
          >
            <div
              className={cn(
                'h-1 rounded-full transition-colors duration-300',
                step <= current ? 'bg-brand' : 'bg-border',
              )}
            />
            <span
              className={cn(
                'font-medium text-xs transition-colors duration-300',
                step <= current ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
