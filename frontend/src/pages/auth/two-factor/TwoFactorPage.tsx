import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { ApiError } from '@/api/error'
import { useLoginTwoFactor } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { RecoveryCodeForm } from '@/components/auth/RecoveryCodeForm'
import { TwoFactorCodeForm } from '@/components/auth/TwoFactorCodeForm'
import { Button } from '@/components/ui/button'
import { TwoFactorExpiredPage } from '@/pages/auth/two-factor/TwoFactorExpiredPage'
import { paths } from '@/paths'
import type {
  RecoveryCodeValues,
  TwoFactorCodeValues,
} from '@/schemas/twoFactor'
import { useSession } from '@/session/useSession'

// Given by the login page, once the password is right.
const stateSchema = z.object({
  challenge: z.string(),
  remember: z.boolean(),
  returnTo: z.string(),
})

/** Second step of the login: a code of the app, or a recovery code. */
export function TwoFactorPage() {
  const { data: state } = stateSchema.safeParse(useLocation().state)
  const navigate = useNavigate()
  const session = useSession()
  const { mutate, error, isPending, reset } = useLoginTwoFactor()
  const [hasLostPhone, setHasLostPhone] = useState(false)

  if (!state) {
    return <Navigate to={paths.login} replace />
  }

  if (
    error instanceof ApiError &&
    error.code === 'two_factor_challenge_expired'
  ) {
    return <TwoFactorExpiredPage />
  }

  const submit = (values: TwoFactorCodeValues | RecoveryCodeValues) =>
    mutate(
      { data: { ...values, challenge: state.challenge } },
      {
        onSuccess: (login) => {
          session.open(login, state.remember)
          navigate(state.returnTo, { replace: true })
        },
      },
    )

  const switchForm = () => {
    reset()
    setHasLostPhone(!hasLostPhone)
  }

  const Form = hasLostPhone ? RecoveryCodeForm : TwoFactorCodeForm

  return (
    <AuthLayout
      title={hasLostPhone ? 'Code de secours' : 'Vérification en deux étapes'}
      description={
        hasLostPhone
          ? 'Entrez l’un des codes enregistrés à l’activation. Chaque code ne sert qu’une fois.'
          : 'Entrez le code à 6 chiffres de votre application d’authentification.'
      }
    >
      <Form error={error} isPending={isPending} onSubmit={submit} />
      <Button variant="ghost" className="w-full" onClick={switchForm}>
        {hasLostPhone
          ? 'Utiliser l’application'
          : 'Utiliser un code de secours'}
      </Button>
    </AuthLayout>
  )
}
