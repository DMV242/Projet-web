import { useHealth } from '@/api/generated'
import { Button } from '@/components/ui/button'

// Placeholder page. Shows the expected pattern: generated hook + shadcn/ui.
export function App() {
  const { isPending, isError, refetch } = useHealth()

  if (isPending) {
    return <p className="p-8">Connexion à l’API…</p>
  }

  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <h1 className="font-semibold text-2xl">Assistant documentaire</h1>
      <p>{isError ? 'L’API ne répond pas.' : 'L’API répond.'}</p>
      <Button onClick={() => refetch()}>Vérifier à nouveau</Button>
    </main>
  )
}
