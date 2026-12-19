import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError } from '../api/error.ts'
import { httpStatus } from '../api/httpStatus.ts'
import {
  getFailure,
  isRunning,
  receiveEvent,
  startExchange,
} from './exchange.ts'

const source = {
  number: 1,
  title: 'Planning.txt',
  format: 'txt' as const,
  page: null,
  excerpt: '…dimanche…',
}

test('an answer grows, then ends with its sources', () => {
  const asked = startExchange('Qui ouvre ?')
  const started = receiveEvent(asked, { type: 'text', text: 'Chloé ' })
  const written = receiveEvent(started, { type: 'text', text: 'ouvre.' })
  const done = receiveEvent(written, { type: 'sources', sources: [source] })

  assert.equal(asked.status, 'searching')
  assert.equal(written.answer, 'Chloé ouvre.')
  assert.equal(written.status, 'writing')
  assert.deepEqual(done.sources, [source])
  assert.equal(done.status, 'done')
})

test('a new question waits for the end of the answer', () => {
  const asked = startExchange('Qui ouvre ?')

  assert.equal(isRunning(asked), true)
  assert.equal(isRunning({ ...asked, status: 'writing' }), true)
  assert.equal(isRunning({ ...asked, status: 'stopped' }), false)
  assert.equal(isRunning({ ...asked, status: 'failed' }), false)
})

test('a question without answer in the documents says so', () => {
  const asked = startExchange('Et le congélateur ?')

  assert.equal(receiveEvent(asked, { type: 'not_found' }).status, 'not_found')
})

test('technical reasons share one status, missing credits have their own', () => {
  const noCredits = new ApiError(httpStatus.paymentRequired, {
    message: 'No credits left.',
    code: 'credits_exhausted',
  })

  assert.equal(getFailure(noCredits, false), 'no_credits')
  assert.equal(
    getFailure(new ApiError(httpStatus.tooManyRequests, undefined), false),
    'failed',
  )
  assert.equal(
    getFailure(new ApiError(httpStatus.badGateway, undefined), false),
    'failed',
  )
  assert.equal(getFailure(new TypeError('network'), false), 'failed')
  assert.equal(getFailure(new SyntaxError('invalid answer'), false), 'failed')
  assert.equal(getFailure(new Error('aborted'), true), 'stopped')
})
