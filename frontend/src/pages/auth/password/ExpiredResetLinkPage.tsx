import { MailX } from 'lucide-react'
import { Link } from 'react-router'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { BackToLogin } from '@/components/auth/BackToLogin'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'

export function ExpiredResetLinkPage() {
  return (
    <AuthLayout
      icon={MailX}
      title="Ce lien n’est plus valable"
      description="Il a déjà servi ou date de plus de 60 minutes."
    >
      <Button asChild size="lg" className="w-full">
        <Link to={paths.forgotPassword}>Demander un nouveau lien</Link>
      </Button>
      <BackToLogin />
    </AuthLayout>
  )
}
