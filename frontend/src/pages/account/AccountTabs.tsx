import { NavLink, Outlet } from 'react-router'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

const TAB =
  'flex h-[30px] items-center rounded-[7px] px-3 font-medium text-[13px] text-zinc-600 outline-none focus-visible:ring-3 focus-visible:ring-ring/25 aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm'

/** Each tab has its own address, so the account menu can open it directly. */
export function AccountTabs() {
  const user = useCurrentUser()

  return (
    <>
      <nav
        aria-label="Mon compte"
        className="inline-flex gap-0.5 self-start rounded-[10px] bg-zinc-200/50 p-[3px]"
      >
        <NavLink to={paths.profile} end className={TAB}>
          Profil
        </NavLink>
        <NavLink to={paths.security} className={TAB}>
          Sécurité
        </NavLink>
      </nav>
      <Outlet context={user} />
    </>
  )
}
