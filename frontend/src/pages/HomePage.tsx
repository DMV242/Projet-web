import { Navigate } from 'react-router'
import { canOpen } from '@/navigation'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Opens the chat. Accounts without it start from the menu. */
export function HomePage() {
  const user = useCurrentUser()

  if (canOpen(user, paths.chat)) {
    return <Navigate to={paths.chat} replace />
  }

  return (
    <>
      <title>Accueil · Nexora</title>
      <h1 className="font-semibold text-2xl tracking-[-0.025em]">
        Bonjour {user.name}
      </h1>
      <p className="text-muted-foreground text-sm">
        Choisissez une page dans le menu.
      </p>
    </>
  )
}
