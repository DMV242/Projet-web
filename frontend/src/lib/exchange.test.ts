import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isRunning, receiveEvent, startExchange } from './exchange.ts'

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
