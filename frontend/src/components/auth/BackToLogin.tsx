import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'

export function BackToLogin() {
  return (
    <Button asChild variant="ghost" className="w-full">
      <Link to={paths.login}>← Retour à la connexion</Link>
    </Button>
  )
}
