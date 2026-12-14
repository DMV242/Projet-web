import { Check, Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { z } from 'zod'
import { useEmailResend } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { FormAlert } from '@/components/FormAlert'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { TextLink } from '@/components/TextLink'
import { paths } from '@/paths'

const RESEND_DELAY_SECONDS = 60
const ONE_SECOND_MS = 1000

const stateSchema = z.object({ email: z.string() })

/** Shown after the registration, and at login while the address is not verified. */
export function EmailSentPage() {
  const { data: state } = stateSchema.safeParse(useLocation().state)
  const { mutate, error, isPending, isSuccess } = useEmailResend()
  const [secondsLeft, setSecondsLeft] = useState(0)
  const isWaiting = secondsLeft > 0

  useEffect(() => {
    if (!isWaiting) {
      return
    }
    const timer = setInterval(
      () => setSecondsLeft((seconds) => seconds - 1),
      ONE_SECOND_MS,
    )
    return () => clearInterval(timer)
  }, [isWaiting])

  if (!state) {
    return <Navigate to={paths.login} replace />
  }

  const resend = () =>
    mutate(
      { data: { email: state.email } },
      { onSuccess: () => setSecondsLeft(RESEND_DELAY_SECONDS) },
    )

  return (
    <AuthLayout
      icon={Mail}
      title="Vérifiez votre boîte mail"
      description={`Nous avons envoyé un lien à ${state.email}. Cliquez dessus pour activer votre compte.`}
    >
      <RequestAlert error={error} />
      {isSuccess && (
        <FormAlert variant="success" icon={Check} title="E-mail renvoyé.">
          Pensez à regarder vos indésirables.
        </FormAlert>
      )}
      <LoadingButton
        variant="outline"
        size="lg"
        className="w-full"
        isPending={isPending}
        disabled={isWaiting}
        onClick={resend}
      >
        {isWaiting ? `Renvoyer dans ${secondsLeft} s` : 'Renvoyer l’e-mail'}
      </LoadingButton>
      {!isSuccess && (
        <p className="text-muted-foreground text-sm">
          Mauvaise adresse ?{' '}
          <TextLink to={paths.register}>Recommencer l’inscription</TextLink>
        </p>
      )}
    </AuthLayout>
  )
}
