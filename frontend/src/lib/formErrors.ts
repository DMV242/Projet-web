import { forEach, isEmpty } from 'lodash-es'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '../api/error.ts'

export const hasFieldErrors = (error: Error): error is ApiError =>
  error instanceof ApiError && !isEmpty(error.fieldErrors)

/** Shows the messages of the API under the fields with the same name. */
export function showFieldErrors<Values extends FieldValues>(
  error: Error,
  setError: UseFormSetError<Values>,
) {
  if (hasFieldErrors(error)) {
    forEach(error.fieldErrors, ([message], field) =>
      setError(field as Path<Values>, { message }),
    )
  }
}
