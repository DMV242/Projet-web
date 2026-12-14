import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  children: ReactNode
}

/** Takes the place of a list that has nothing yet. */
export function EmptyState({ icon: Icon, title, children }: EmptyStateProps) {
  return (
    <div className="flex animate-arrive flex-col items-center px-4 pt-10 pb-14 text-center">
      <span className="flex size-[54px] items-center justify-center rounded-[14px] border shadow-xs">
        <Icon aria-hidden className="size-5 text-zinc-600" />
      </span>
      <h2 className="mt-3 font-semibold text-[15px]">{title}</h2>
      <p className="mt-1.5 max-w-[320px] text-balance text-[13px] text-muted-foreground leading-normal">
        {children}
      </p>
    </div>
  )
}
