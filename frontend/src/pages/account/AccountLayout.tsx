import { Outlet } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Title shared by the pages of my own account. */
export function AccountLayout() {
  const user = useCurrentUser()

  return (
    <>
      <PageHeader
        title="Mon compte"
        description="Profil, mot de passe et sécurité"
      />
      <Outlet context={user} />
    </>
  )
}
