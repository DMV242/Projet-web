import { useQuery } from '@tanstack/react-query'
import { Check, Clock, MailX } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { invitationsLookup } from '@/api/generated'
import { AcceptInvitationForm } from '@/components/auth/AcceptInvitationForm'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { BackToLogin } from '@/components/auth/BackToLogin'
import { InvitationSkeleton } from '@/components/auth/InvitationSkeleton'
import { RequestAlert } from '@/components/RequestAlert'
import { Button } from '@/components/ui/button'
import { hasFieldErrors } from '@/lib/formErrors'
import { getLinkValue } from '@/lib/linkValues'
import { paths } from '@/paths'

/** Opened by the link of the email. */
export function InvitationPage() {
  const token = getLinkValue(useLocation().hash, 'token')
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => invitationsLookup({ token: token ?? '' }),
    enabled: token !== undefined,
    refetchOnWindowFocus: false,
  })

  if (isLoading) {
    return (
      <AuthLayout title="Rejoindre votre équipe">
        <InvitationSkeleton />
      </AuthLayout>
    )
  }

  if (error && !hasFieldErrors(error)) {
    return (
      <AuthLayout title="Invitation indisponible">
        <RequestAlert error={error} />
        <BackToLogin />
      </AuthLayout>
    )
  }

  if (data?.status === 'expired') {
    return (
      <AuthLayout
        icon={Clock}
        title="Invitation expirée"
        description={`Les invitations sont valables 7 jours. Demandez à ${data.inviter_name}, chez ${data.organization_name}, de vous en renvoyer une.`}
      >
        <BackToLogin />
      </AuthLayout>
    )
  }

  if (data?.status === 'accepted') {
    return (
      <AuthLayout
        icon={Check}
        title="Invitation déjà utilisée"
        description={`Un compte existe déjà pour cette invitation. Connectez-vous avec ${data.email}.`}
      >
        <Button asChild size="lg" className="w-full">
          <Link to={paths.login}>Se connecter</Link>
        </Button>
      </AuthLayout>
    )
  }

  if (token && data && !error) {
    return (
      <AuthLayout title="Rejoindre votre équipe">
        <AcceptInvitationForm
          token={token}
          invitation={data}
          onInvalid={refetch}
        />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      icon={MailX}
      title="Invitation introuvable"
      description="Elle a été annulée ou remplacée par une plus récente. Vérifiez vos derniers e-mails, ou demandez une nouvelle invitation."
    >
      <BackToLogin />
    </AuthLayout>
  )
}
