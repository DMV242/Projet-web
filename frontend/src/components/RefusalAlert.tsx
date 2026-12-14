import { CircleAlert } from 'lucide-react'
import { FormAlert } from '@/components/FormAlert'
import { RequestAlert } from '@/components/RequestAlert'
import { hasFieldErrors } from '@/lib/formErrors'

interface RefusalAlertProps {
  error: Error | null
}

/** Why an action on an account was not done: the API gives the reason. */
export function RefusalAlert({ error }: RefusalAlertProps) {
  if (error && hasFieldErrors(error) && error.fieldErrors.account) {
    return (
      <FormAlert
        variant="warning"
        icon={CircleAlert}
        title="Action impossible."
      >
        {error.fieldErrors.account.join(' ')}
      </FormAlert>
    )
  }

  return <RequestAlert error={error} />
}
