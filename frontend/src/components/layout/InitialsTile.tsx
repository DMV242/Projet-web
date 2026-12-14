import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'

interface InitialsTileProps {
  name: string
  className?: string
}

export function InitialsTile({ name, className }: InitialsTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center bg-orange-600 font-semibold text-white',
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
