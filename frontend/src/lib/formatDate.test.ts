import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDate, formatDateTime } from './formatDate.ts'

const DATE = '2026-12-03T12:00:00.000000Z'

test('a date of the API shows in French', () => {
  assert.equal(formatDate(DATE), '3 déc. 2026')
})

test('a date can show its time', () => {
  // The hour depends on the time zone of the machine.
  assert.match(formatDateTime(DATE), /^3 déc\. 2026 · \d{2}:00$/)
})
