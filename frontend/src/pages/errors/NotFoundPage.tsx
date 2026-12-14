import { Link } from 'react-router'
import { ErrorCard } from '@/components/ErrorCard'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'

const CODE = 404

export function NotFoundPage() {
  return (
    <ErrorCard
      code={CODE}
      symbol={
        <span className="font-bold text-[34px] tracking-[-0.04em]">{CODE}</span>
      }
      title="Page introuvable"
      description="Cette page n’existe pas ou a été déplacée. Vérifiez l’adresse, ou repartez du chat."
    >
      <Button asChild variant="outline">
        <Link to={paths.home}>Retour au chat</Link>
      </Button>
    </ErrorCard>
  )
}
