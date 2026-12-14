import { CircleAlert, Clock, Lock } from 'lucide-react'
import { FormAlert } from '@/components/FormAlert'
import { UnavailableAlert } from '@/components/UnavailableAlert'
import type { LoginFailure } from '@/pages/auth/login/loginFailure'

interface LoginAlertProps {
  failure: LoginFailure
}

export function LoginAlert({ failure }: LoginAlertProps) {
  switch (failure.reason) {
    case 'invalid_credentials':
      return (
        <FormAlert
          variant="destructive"
          icon={CircleAlert}
          title="Identifiants incorrects."
        >
          Vérifiez l’e-mail et le mot de passe.
        </FormAlert>
      )
    case 'account_disabled':
      return (
        <FormAlert variant="warning" icon={Lock} title="Compte désactivé.">
          Contactez l’administrateur de votre entreprise.
        </FormAlert>
      )
    case 'too_many_attempts':
      return (
        <FormAlert
          variant="destructive"
          icon={Clock}
          title="Trop de tentatives."
        >
          {`Réessayez dans ${failure.retryInSeconds} secondes ou réinitialisez votre mot de passe.`}
        </FormAlert>
      )
    case 'unavailable':
      return <UnavailableAlert />
  }
}
