import { Clock } from 'lucide-react'
import { Link } from 'react-router'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'

export function TwoFactorExpiredPage() {
  return (
    <AuthLayout
      icon={Clock}
      title="Délai dépassé"
      description="Le code doit être saisi dans les 5 minutes. Reconnectez-vous pour recommencer."
    >
      <Button asChild size="lg" className="w-full">
        <Link to={paths.login}>Se reconnecter</Link>
      </Button>
    </AuthLayout>
  )
}
