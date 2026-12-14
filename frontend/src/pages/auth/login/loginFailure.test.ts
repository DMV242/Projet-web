import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError } from '../../../api/error.ts'
import { httpStatus } from '../../../api/httpStatus.ts'
import { getLoginFailure } from './loginFailure.ts'

const RETRY_AFTER = 42

const refusal = (status: number, code: string, extra = {}) =>
  new ApiError(status, { message: '', code, ...extra })

test('each refusal of the API has its own message', () => {
  assert.deepEqual(
    getLoginFailure(refusal(httpStatus.unauthenticated, 'invalid_credentials')),
    {
      reason: 'invalid_credentials',
    },
  )
  assert.deepEqual(
    getLoginFailure(refusal(httpStatus.forbidden, 'account_disabled')),
    {
      reason: 'account_disabled',
    },
  )
  assert.deepEqual(
    getLoginFailure(
      refusal(httpStatus.tooManyRequests, 'too_many_attempts', {
        retry_after: RETRY_AFTER,
      }),
    ),
    { reason: 'too_many_attempts', retryInSeconds: RETRY_AFTER },
  )
})

test('a server error or a lost network shows the service as unavailable', () => {
  assert.deepEqual(
    getLoginFailure(new ApiError(httpStatus.serverError, undefined)),
    {
      reason: 'unavailable',
    },
  )
  assert.deepEqual(getLoginFailure(new TypeError('Failed to fetch')), {
    reason: 'unavailable',
  })
})
