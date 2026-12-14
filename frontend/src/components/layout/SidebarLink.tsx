import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Link, useMatch } from 'react-router'
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'

interface SidebarLinkProps {
  label: string
  to: string
  icon: LucideIcon
}

export function SidebarLink({ label, to, icon: Icon }: SidebarLinkProps) {
  // "/*" keeps the entry active on its sub-pages.
  const isActive = useMatch(`${to}/*`) !== null

  return (
    <SidebarMenuItem>
      {isActive && (
        <motion.span
          // Slides from the previous entry.
          layoutId="menu-marker"
          className="absolute inset-y-[7px] -left-3 w-[3px] rounded-r-[3px] bg-brand group-data-[collapsible=icon]:-left-2"
        />
      )}
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={label}
        className="h-[34px] gap-2.5 rounded-lg px-2.5 transition-[width,height,padding,background-color,color] data-active:font-semibold"
      >
        <Link to={to} aria-current={isActive ? 'page' : undefined}>
          <Icon aria-hidden />
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
