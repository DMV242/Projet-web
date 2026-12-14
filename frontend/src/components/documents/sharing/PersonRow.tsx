import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { Person } from '@/api/mocks/document'
import { InitialsAvatar } from '@/components/InitialsAvatar'

interface PersonRowProps {
  person: Person
  note?: string
  // Right of the person, and what can change it.
  children: ReactNode
}

export function PersonRow({
  person: { name, email },
  note,
  children,
}: PersonRowProps) {
  return (
    <motion.li
      exit={{ opacity: 0, pointerEvents: 'none' }}
      className="flex animate-arrive flex-wrap items-center gap-x-2.5 gap-y-1.5 py-2"
    >
      <InitialsAvatar name={name} />
      <div className="min-w-0 flex-[1_1_130px]">
        <p className="truncate font-medium">
          {name} {note}
        </p>
        <p className="truncate text-muted-foreground text-xs">{email}</p>
      </div>
      <div className="flex items-center gap-1">{children}</div>
    </motion.li>
  )
}
