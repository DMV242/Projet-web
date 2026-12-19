import { motion } from 'framer-motion'
import { split } from 'lodash-es'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { tabState } from '@/lib/tabState'

interface PageTabProps {
  to: string
  children: ReactNode
}

/** Tab with its own address. Place several of them in a <nav>. */
export function PageTab({ to, children }: PageTabProps) {
  // The tabs of a page start with the same word: "/documents/partages".
  const [, section] = split(to, '/')

  return (
    <NavLink
      to={to}
      state={tabState}
      end
      className="relative isolate flex h-[30px] items-center gap-1 rounded-[7px] px-3 font-medium text-[13px] text-zinc-600 outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/25 aria-[current=page]:text-foreground"
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              // Slides from the previous tab.
              layoutId={`tab-${section}`}
              className="absolute inset-0 -z-10 rounded-[7px] bg-card shadow-sm"
            />
          )}
          {children}
        </>
      )}
    </NavLink>
  )
}
