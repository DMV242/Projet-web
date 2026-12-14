import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  icon: LucideIcon
  value: string
  // Next to the value.
  badge?: ReactNode
  note: string
}

/** One number of a page, and what it means. */
export function StatCard({
  label,
  icon: Icon,
  value,
  badge,
  note,
}: StatCardProps) {
  return (
    <section
      aria-label={label}
      className="flex min-w-0 flex-col gap-1.5 rounded-[14px] border bg-card p-[18px] shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-medium text-sm">{label}</h2>
        <Icon aria-hidden className="size-4 shrink-0 text-primary" />
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <p
          key={value}
          className="animate-value font-semibold text-[26px] leading-tight tracking-[-0.025em]"
        >
          {value}
        </p>
        {badge}
      </div>
      <p className="text-muted-foreground text-xs">{note}</p>
    </section>
  )
}
