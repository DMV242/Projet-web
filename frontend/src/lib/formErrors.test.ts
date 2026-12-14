import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { ApiError } from '../api/error.ts'
import { hasFieldErrors, showFieldErrors } from './formErrors.ts'

const INVALID = 422
const SERVER_ERROR = 500

test('each message of the API goes under its field', () => {
  const setError = mock.fn()
  const error = new ApiError(INVALID, {
    message: 'Invalid',
    errors: { email: ['Cette adresse a déjà un compte.', 'Autre message'] },
  })

  showFieldErrors(error, setError)

  assert.equal(setError.mock.callCount(), 1)
  assert.deepEqual(setError.mock.calls[0]?.arguments, [
    'email',
    { message: 'Cette adresse a déjà un compte.' },
  ])
})

test('other errors touch no field', () => {
  const setError = mock.fn()

  showFieldErrors(new TypeError('Failed to fetch'), setError)
  showFieldErrors(new ApiError(SERVER_ERROR, undefined), setError)

  assert.equal(setError.mock.callCount(), 0)
  assert.equal(hasFieldErrors(new ApiError(SERVER_ERROR, undefined)), false)
})
