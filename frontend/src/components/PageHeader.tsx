import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  // Main actions of the page, on the right.
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div
      data-slot="page-frame"
      className="flex flex-wrap items-end justify-between gap-3"
    >
      <div>
        <h1 className="font-semibold text-2xl tracking-[-0.025em]">{title}</h1>
        {description && (
          <div className="mt-1 text-[13px] text-muted-foreground">
            {description}
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
