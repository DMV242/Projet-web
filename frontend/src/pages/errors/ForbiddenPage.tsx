import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { ErrorCard } from '@/components/ErrorCard'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'

const CODE = 403

export function ForbiddenPage() {
  return (
    <ErrorCard
      code={CODE}
      symbol={<Lock className="size-[30px]" aria-hidden />}
      title="Accès refusé"
      description="Vous n’avez pas le droit d’ouvrir cette page. Si vous en avez besoin, demandez-le à l’administrateur de votre entreprise."
    >
      <Button asChild>
        <Link to={paths.home}>Retour au chat</Link>
      </Button>
    </ErrorCard>
  )
}
