import { Outlet } from 'react-router'
import { PageTab } from '@/components/PageTab'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Each tab has its own address, so the account menu can open it directly. */
export function AccountTabs() {
  const user = useCurrentUser()

  return (
    <>
      <nav
        data-slot="page-frame"
        aria-label="Mon compte"
        className="inline-flex gap-0.5 self-start rounded-[10px] bg-zinc-200/50 p-[3px]"
      >
        <PageTab to={paths.profile}>Profil</PageTab>
        <PageTab to={paths.security}>Sécurité</PageTab>
      </nav>
      <Outlet context={user} />
    </>
  )
}
