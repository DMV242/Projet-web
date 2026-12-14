import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getTimeLeft } from './expiration.ts'

const now = Date.parse('2026-12-14T10:00:00Z')

test('a started day counts as a full one', () => {
  assert.equal(getTimeLeft('2026-12-21T10:00:00Z', now), 'Dans 7 jours')
  assert.equal(getTimeLeft('2026-12-20T10:00:01Z', now), 'Dans 7 jours')
  assert.equal(getTimeLeft('2026-12-14T11:00:00Z', now), 'Dans 1 jour')
})

test('nothing is left after the date', () => {
  assert.equal(getTimeLeft('2026-12-14T10:00:00Z', now), undefined)
  assert.equal(getTimeLeft('2026-12-01T10:00:00Z', now), undefined)
})
