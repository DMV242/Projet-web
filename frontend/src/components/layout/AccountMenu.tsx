import { ChevronDown, LogOut, Shield, User } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import { getInitials } from '@/lib/initials'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'
import { useLogoutAndLeave } from '@/session/useLogoutAndLeave'

export function AccountMenu() {
  const user = useCurrentUser()
  const { logout, isPending } = useLogoutAndLeave()
  const [firstName] = user.name.split(' ')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          aria-label="Menu du compte"
          className="h-10 rounded-full bg-white/80 pr-2 pl-1 text-[13px] shadow-none"
        >
          <span className="flex size-[30px] items-center justify-center rounded-full bg-linear-135 from-orange-300 to-brand font-semibold text-white text-xs">
            {getInitials(user.name)}
          </span>
          <span className="hidden sm:inline">{firstName}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-60 rounded-xl border border-white/80 bg-white/75 p-1.5 shadow-[0_20px_50px_rgba(24,24,27,0.18)] ring-0 backdrop-blur-2xl backdrop-saturate-180"
      >
        <DropdownMenuLabel className="px-2.5 pt-2 pb-2.5 font-normal">
          <p className="font-semibold text-foreground text-sm">{user.name}</p>
          <p>{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="h-[34px] gap-2.5 px-2.5">
          <Link to={paths.profile}>
            <User aria-hidden />
            Profil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="h-[34px] gap-2.5 px-2.5">
          <Link to={paths.security}>
            <Shield aria-hidden />
            Sécurité
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="h-[34px] gap-2.5 px-2.5"
          disabled={isPending}
          aria-busy={isPending}
          onSelect={(event) => {
            // The menu stays open to show that the logout is running.
            event.preventDefault()
            logout()
          }}
        >
          {isPending ? <Spinner /> : <LogOut aria-hidden />}
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
