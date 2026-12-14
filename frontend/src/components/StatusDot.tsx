import { cn } from '@/lib/utils'

const colors = {
  success: 'bg-emerald-500',
  warning: 'bg-orange-500',
  muted: 'bg-zinc-400',
}

interface StatusDotProps {
  color: keyof typeof colors
  children: string
}

export function StatusDot({ color, children }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className={cn('size-[7px] rounded-full', colors[color])} />
      {children}
    </span>
  )
}
