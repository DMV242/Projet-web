import { ApiError } from '../../../api/error.ts'

export type LoginFailure =
  | { reason: 'invalid_credentials' }
  | { reason: 'account_disabled' }
  | { reason: 'too_many_attempts'; retryInSeconds: number }
  | { reason: 'unavailable' }

const DEFAULT_WAIT_SECONDS = 60

/** Turns the error of POST /login into the message to show. */
export function getLoginFailure(error: Error): LoginFailure {
  const code = error instanceof ApiError ? error.code : undefined

  switch (code) {
    case 'invalid_credentials':
    case 'account_disabled':
      return { reason: code }
    case 'too_many_attempts':
      return {
        reason: code,
        retryInSeconds: (error as ApiError).retryAfter ?? DEFAULT_WAIT_SECONDS,
      }
    default:
      return { reason: 'unavailable' }
  }
}
