import { Clock } from 'lucide-react'
import { ApiError } from '@/api/error'
import { FormAlert } from '@/components/FormAlert'
import { UnavailableAlert } from '@/components/UnavailableAlert'
import { hasFieldErrors } from '@/lib/formErrors'

interface RequestAlertProps {
  error: Error | null
}

/** Why a form could not be sent. Field errors show under their own field. */
export function RequestAlert({ error }: RequestAlertProps) {
  if (!error || hasFieldErrors(error)) {
    return null
  }

  if (error instanceof ApiError && error.code === 'too_many_attempts') {
    return (
      <FormAlert variant="destructive" icon={Clock} title="Trop de demandes.">
        {error.retryAfter
          ? `Réessayez dans ${error.retryAfter} secondes.`
          : 'Réessayez plus tard.'}
      </FormAlert>
    )
  }

  return <UnavailableAlert />
}
