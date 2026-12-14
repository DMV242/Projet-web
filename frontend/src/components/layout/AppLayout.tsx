import type { CSSProperties } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { AppTopbar } from '@/components/layout/AppTopbar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { canOpen } from '@/navigation'
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage'
import { useCurrentUser } from '@/session/useCurrentUser'

const BACKGROUND =
  'bg-[radial-gradient(900px_320px_at_88%_-80px,rgba(249,115,22,0.12),transparent_70%),radial-gradient(700px_280px_at_25%_-120px,rgba(20,184,166,0.10),transparent_70%)]'

/** Frame of every connected page: side menu, top bar, and the 403 page. */
export function AppLayout() {
  const user = useCurrentUser()
  const { pathname } = useLocation()

  return (
    <TooltipProvider>
      <SidebarProvider style={{ '--sidebar-width': '15rem' } as CSSProperties}>
        <AppSidebar />
        <SidebarInset className={`min-w-0 ${BACKGROUND}`}>
          <AppTopbar />
          <div className="flex w-full max-w-[1240px] flex-col gap-5 px-4 pt-5 pb-9 md:px-7">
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
