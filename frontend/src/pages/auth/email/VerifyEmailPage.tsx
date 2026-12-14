import { useQuery } from '@tanstack/react-query'
import { MailX } from 'lucide-react'
import { Navigate, useLocation } from 'react-router'
import { emailVerify } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { BackToLogin } from '@/components/auth/BackToLogin'
import { RequestAlert } from '@/components/RequestAlert'
import { Spinner } from '@/components/ui/spinner'
import { hasFieldErrors } from '@/lib/formErrors'
import { getLinkValue } from '@/lib/linkValues'
import { paths } from '@/paths'
import { getToken } from '@/session/token'

/** Opened by the link of the email, after a registration or an email change. */
export function VerifyEmailPage() {
  const token = getLinkValue(useLocation().hash, 'token')
  // The link works once. A query runs once per token, even if the page renders twice.
  const { isSuccess, isLoading, error } = useQuery({
    queryKey: ['email-verify', token],
    queryFn: async () => {
      await emailVerify({ token: token ?? '' })
      return true
    },
    enabled: token !== undefined,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  if (isSuccess) {
    return (
      <Navigate
        to={getToken() ? paths.profile : paths.login}
        replace
        state={{ notice: 'email_verified' }}
      />
    )
  }

  if (isLoading) {
    return (
      <AuthLayout title="Validation de votre adresse…">
        <p
          role="status"
          className="flex items-center gap-2 text-muted-foreground text-sm"
        >
          <Spinner />
          Nous vérifions votre lien.
        </p>
      </AuthLayout>
    )
  }

  if (error && !hasFieldErrors(error)) {
    return (
      <AuthLayout title="Validation impossible">
        <RequestAlert error={error} />
        <BackToLogin />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      icon={MailX}
      title="Ce lien n’est plus valable"
      description="Il a déjà servi ou date de plus de 60 minutes. Connectez-vous : si votre adresse n’est pas encore validée, vous pourrez demander un nouveau lien."
    >
      <BackToLogin />
    </AuthLayout>
  )
}
