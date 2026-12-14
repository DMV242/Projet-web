import { map } from 'lodash-es'
import { Logo } from '@/components/Logo'
import { CreditCard } from '@/components/layout/CreditCard'
import { InitialsTile } from '@/components/layout/InitialsTile'
import { SidebarLink } from '@/components/layout/SidebarLink'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { getNavigation, roleLabels } from '@/navigation'
import { useCurrentUser } from '@/session/useCurrentUser'

export function AppSidebar() {
  const user = useCurrentUser()
  const organizationName = user.organization?.name ?? 'Plateforme Nexora'

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3.5 p-3 pt-3.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <div className="flex items-center justify-between px-1.5 pt-1 group-data-[collapsible=icon]:p-0">
          <div className="flex items-center gap-[9px] group-data-[collapsible=icon]:hidden">
            <Logo className="size-[26px]" />
            <span className="font-semibold text-[17px] text-foreground tracking-[-0.03em]">
              Nexora
            </span>
          </div>
          <SidebarTrigger variant="outline" className="rounded-[7px]" />
        </div>
        <div className="flex items-center gap-2.5 rounded-[10px] border border-zinc-100 bg-zinc-50 p-2 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
          <InitialsTile
            name={organizationName}
            className="size-7 rounded-[7px] text-[11px]"
          />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate font-semibold text-[13px] text-foreground">
              {organizationName}
            </p>
            <p className="text-muted-foreground text-xs">
              {roleLabels[user.role]}
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Menu principal">
          {map(getNavigation(user), (group) => (
            <SidebarGroup
              key={group.label}
              className="px-3 py-0 group-data-[collapsible=icon]:px-2"
            >
              <SidebarGroupLabel className="h-auto px-2.5 pt-3 pb-1.5 text-[11px] text-muted-foreground group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:h-3 group-data-[collapsible=icon]:p-0">
                {group.label}
              </SidebarGroupLabel>
              <SidebarMenu className="gap-px">
                {map(group.items, (item) => (
                  <SidebarLink
                    key={item.to}
                    label={item.label}
                    to={item.to}
                    icon={item.icon}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      {user.organization && (
        <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
          <CreditCard />
        </SidebarFooter>
      )}
    </Sidebar>
  )
}
