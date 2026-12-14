import { Outlet } from 'react-router'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Title shared by the pages of my own account. */
export function AccountLayout() {
  const user = useCurrentUser()

  return (
    <>
      <div>
        <h1 className="font-semibold text-2xl tracking-[-0.025em]">
          Mon compte
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Profil, mot de passe et sécurité
        </p>
      </div>
      <Outlet context={user} />
    </>
  )
}
