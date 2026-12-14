import { useCurrentUser } from '@/session/useCurrentUser'

// Placeholder until the chat and the documents arrive.
export function HomePage() {
  const user = useCurrentUser()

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
