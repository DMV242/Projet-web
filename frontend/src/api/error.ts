import { z } from 'zod'
import { httpStatus } from './httpStatus.ts'

const bodySchema = z.object({
  message: z.string(),
  // Set when the screen depends on the reason: see ErrorCode in the backend.
  code: z.string().optional(),
  // Seconds to wait after too many attempts.
  retry_after: z.number().optional(),
  // Codes the user can still try during a login.
  remaining_attempts: z.number().optional(),
  // Messages of each invalid field.
  errors: z.record(z.string(), z.array(z.string())).optional(),
})

/** Refusal of the API. A network failure is not one: it stays a TypeError. */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly retryAfter?: number
  readonly remainingAttempts?: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, body: unknown) {
    const details = bodySchema.safeParse(body).data
    super(details?.message ?? `The API answered ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.code = details?.code
    this.retryAfter = details?.retry_after
    this.remainingAttempts = details?.remaining_attempts
    this.fieldErrors = details?.errors ?? {}
  }

  /** The token no longer gives access: expired, revoked or account disabled. */
  get endsSession() {
    return (
      this.status === httpStatus.unauthenticated ||
      this.code === 'account_disabled'
    )
  }

  /** Trying again gives the same answer. */
  get isFinal() {
    return this.status < httpStatus.serverError
  }
}
