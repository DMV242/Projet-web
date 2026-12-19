import { flatMap } from 'lodash-es'
import { CircleAlert } from 'lucide-react'
import { FormAlert } from '@/components/FormAlert'
import { RequestAlert } from '@/components/RequestAlert'
import { hasFieldErrors } from '@/lib/formErrors'

interface RefusalAlertProps {
  error: Error | null
}

/** Why an action without a form was not done: no field can show the reason. */
export function RefusalAlert({ error }: RefusalAlertProps) {
  if (error && hasFieldErrors(error)) {
    return (
      <FormAlert
        variant="warning"
        icon={CircleAlert}
        title="Action impossible."
      >
        {flatMap(error.fieldErrors).join(' ')}
      </FormAlert>
    )
  }

  return <RequestAlert error={error} />
}
