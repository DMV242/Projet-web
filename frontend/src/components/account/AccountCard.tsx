import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AccountCardProps {
  title: string
  description: string
  // Shown on the right of the title.
  badge?: ReactNode
  className?: string
  children: ReactNode
}

export function AccountCard({
  title,
  description,
  badge,
  className,
  children,
}: AccountCardProps) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-3.5 rounded-[14px] border bg-card p-[18px] shadow-xs',
        className,
      )}
    >
      <div>
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-[15px] tracking-[-0.01em]">
            {title}
          </h2>
          {badge}
        </div>
        <p className="mt-0.5 text-[13px] text-muted-foreground leading-normal">
          {description}
        </p>
      </div>
      {children}
    </section>
  )
}
