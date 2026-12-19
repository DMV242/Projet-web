import { cn } from 'cn'
import type { CSSProperties } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { AppTopbar } from '@/components/layout/AppTopbar'
import { PAGE_BACKGROUND } from '@/components/layout/background'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useIsTabChange } from '@/hooks/useIsTabChange'
import { canOpen } from '@/navigation'
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Frame of every connected page: side menu, top bar, and the 403 page. */
export function AppLayout() {
  const user = useCurrentUser()
  const { pathname } = useLocation()
  const isTabChange = useIsTabChange()

  return (
    <TooltipProvider>
      <SidebarProvider style={{ '--sidebar-width': '15rem' } as CSSProperties}>
        <AppSidebar />
        <SidebarInset className={`min-w-0 ${PAGE_BACKGROUND}`}>
          <AppTopbar />
          <div
            className={cn(
              'flex w-full max-w-[1240px] flex-col gap-5 px-4 pt-5 pb-9 md:px-7',
              // From a tab to another, the title and the tabs stay in place.
              isTabChange
                ? '*:not-data-[slot=page-frame]:animate-arrive'
                : '*:animate-arrive',
            )}
          >
            {canOpen(user, pathname) ? (
              <Outlet context={user} />
            ) : (
              <ForbiddenPage />
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
