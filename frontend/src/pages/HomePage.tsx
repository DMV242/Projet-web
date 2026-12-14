import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/session/useCurrentUser'
import { useLogoutAndLeave } from '@/session/useLogoutAndLeave'

// Placeholder until the chat and the documents arrive.
export function HomePage() {
  const user = useCurrentUser()
  const logout = useLogoutAndLeave()

  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <title>Accueil · Nexora</title>
      <h1 className="font-semibold text-2xl">Bonjour {user.name}</h1>
      <p className="text-muted-foreground text-sm">
        {user.organization?.name ?? 'Plateforme Nexora'} · {user.email}
      </p>
      <Button variant="outline" onClick={logout}>
        Se déconnecter
      </Button>
    </main>
  )
}
