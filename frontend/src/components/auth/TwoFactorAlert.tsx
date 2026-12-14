import { CircleAlert } from 'lucide-react'
import { ApiError } from '@/api/error'
import { LoginAlert } from '@/components/auth/LoginAlert'
import { FormAlert } from '@/components/FormAlert'
import { RequestAlert } from '@/components/RequestAlert'

interface TwoFactorAlertProps {
  error: Error | null
}

const describeAttempts = (count: number) =>
  `Il vous reste ${count} ${count > 1 ? 'essais' : 'essai'}.`

/** Why the second step of the login was refused. */
export function TwoFactorAlert({ error }: TwoFactorAlertProps) {
  const code = error instanceof ApiError ? error.code : undefined

  if (error instanceof ApiError && code === 'invalid_two_factor_code') {
    return (
      <FormAlert
        variant="destructive"
        icon={CircleAlert}
        title="Code incorrect."
      >
        {describeAttempts(error.remainingAttempts ?? 0)}
      </FormAlert>
    )
  }

  return code === 'account_disabled' ? (
    <LoginAlert failure={{ reason: code }} />
  ) : (
    <RequestAlert error={error} />
  )
}
