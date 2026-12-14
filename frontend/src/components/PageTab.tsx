import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

interface PageTabProps {
  to: string
  children: ReactNode
}

/** Tab with its own address. Place several of them in a <nav>. */
export function PageTab({ to, children }: PageTabProps) {
  return (
    <NavLink
      to={to}
      end
      className="flex h-[30px] items-center gap-1 rounded-[7px] px-3 font-medium text-[13px] text-zinc-600 outline-none focus-visible:ring-3 focus-visible:ring-ring/25 aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
    >
      {children}
    </NavLink>
  )
}
