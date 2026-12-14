import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDate } from './formatDate.ts'

test('a date of the API shows in French', () => {
  assert.equal(formatDate('2026-12-03T12:00:00.000000Z'), '3 déc. 2026')
})
