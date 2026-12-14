import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { z } from 'zod'
import { clearToken, saveToken } from '../session/token.ts'
import { apiFetch } from './client.ts'
import { ApiError } from './error.ts'
import { httpStatus } from './httpStatus.ts'

const RETRY_AFTER = 42

const URL = 'http://localhost:8000/api/me'

function fakeStorage() {
  const values = new Map<string, string>()

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  }
}

const answer = (body: unknown, status: number = httpStatus.ok) =>
  mock.method(globalThis, 'fetch', async () => Response.json(body, { status }))

const sentHeaders = (fetchMock: ReturnType<typeof answer>) =>
  new Headers(fetchMock.mock.calls[0]?.arguments[1]?.headers)

beforeEach(() => {
  Object.defineProperties(globalThis, {
    localStorage: { value: fakeStorage(), configurable: true },
    sessionStorage: { value: fakeStorage(), configurable: true },
  })
})

afterEach(() => mock.restoreAll())

test('the token goes with every call, and no longer after the logout', async () => {
  const fetchMock = answer({})
  saveToken('abc', true)
  await apiFetch(URL)
  assert.equal(sentHeaders(fetchMock).get('Authorization'), 'Bearer abc')

  fetchMock.mock.resetCalls()
  clearToken()
  await apiFetch(URL)
  assert.equal(sentHeaders(fetchMock).get('Authorization'), null)
})

test('"stay connected" decides which storage keeps the token', () => {
  saveToken('abc', true)
  assert.equal(localStorage.getItem('nexora.token'), 'abc')

  saveToken('def', false)
  assert.equal(localStorage.getItem('nexora.token'), null)
  assert.equal(sessionStorage.getItem('nexora.token'), 'def')
})

test('a response that breaks the contract is refused', async () => {
  answer({ id: 'one' })

  await assert.rejects(apiFetch(URL, { schema: z.object({ id: z.number() }) }))
})

test('a refusal keeps its code, its delay and its field errors', async () => {
  answer(
    {
      message: 'Trop de tentatives.',
      code: 'too_many_attempts',
      retry_after: RETRY_AFTER,
      errors: { email: ['Adresse invalide.'] },
    },
    httpStatus.tooManyRequests,
  )

  await assert.rejects(apiFetch(URL), (error) => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.status, httpStatus.tooManyRequests)
    assert.equal(error.code, 'too_many_attempts')
    assert.equal(error.retryAfter, RETRY_AFTER)
    assert.deepEqual(error.fieldErrors, { email: ['Adresse invalide.'] })
    return true
  })
})

test('an error page that is not JSON is still an ApiError', async () => {
  mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response('<h1>Bad gateway</h1>', { status: httpStatus.badGateway }),
  )

  await assert.rejects(apiFetch(URL), {
    name: 'ApiError',
    status: httpStatus.badGateway,
  })
})

test('only a lost access ends the session', () => {
  assert.equal(
    new ApiError(httpStatus.unauthenticated, undefined).endsSession,
    true,
  )
  assert.equal(
    new ApiError(httpStatus.forbidden, {
      message: '',
      code: 'account_disabled',
    }).endsSession,
    true,
  )
  assert.equal(
    new ApiError(httpStatus.forbidden, { message: '' }).endsSession,
    false,
  )
  assert.equal(
    new ApiError(httpStatus.serverError, undefined).endsSession,
    false,
  )
})
