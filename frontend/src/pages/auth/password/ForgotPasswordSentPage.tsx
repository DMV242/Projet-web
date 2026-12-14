import { Mail } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { BackToLogin } from '@/components/auth/BackToLogin'

// Same text whether the account exists or not.
export function ForgotPasswordSentPage() {
  return (
    <AuthLayout
      icon={Mail}
      title="Consultez vos e-mails"
      description="Si un compte existe pour cette adresse, un lien de réinitialisation vient d’être envoyé. Il est valable 60 minutes."
    >
      <BackToLogin />
    </AuthLayout>
  )
}
