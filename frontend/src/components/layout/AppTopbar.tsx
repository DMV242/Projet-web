import { Bell, Search, Sun } from 'lucide-react'
import { AccountMenu } from '@/components/layout/AccountMenu'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SidebarTrigger } from '@/components/ui/sidebar'

// Search, theme and notifications are not wired yet: no ticket covers them.
export function AppTopbar() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-zinc-200/70 border-b bg-white/55 px-4 backdrop-blur-xl backdrop-saturate-180 md:px-7">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <SidebarTrigger variant="outline" className="md:hidden" />
        <div className="relative w-full max-w-[300px]">
          <Search
            className="absolute top-1/2 left-2.5 size-[15px] -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Rechercher"
            placeholder="Rechercher un document, un membre…"
            className="truncate rounded-[9px] bg-white/80 pr-12 pl-9 shadow-none md:text-[13px]"
          />
          <kbd className="absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-[5px] border bg-card px-[5px] font-sans text-[11px] text-muted-foreground sm:block">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Thème"
          className="hidden bg-white/80 shadow-none sm:inline-flex"
        >
          <Sun aria-hidden />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className="bg-white/80 shadow-none"
        >
          <Bell aria-hidden />
        </Button>
        <AccountMenu />
      </div>
    </header>
  )
}
