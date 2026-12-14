import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getDaysLeft, isEndingSoon, TRASH_DAYS } from './trash.ts'

const DELETED_AT = '2026-12-01T10:00:00.000Z'
const LAST_WEEK = 7

const daysLeftOn = (date: string) => getDaysLeft(DELETED_AT, Date.parse(date))

test('a document stays 30 days in the trash', () => {
  assert.equal(daysLeftOn(DELETED_AT), TRASH_DAYS)
  assert.equal(daysLeftOn('2026-12-02T10:00:00.000Z'), TRASH_DAYS - 1)
  assert.equal(daysLeftOn('2026-12-31T09:59:00.000Z'), 1)
  assert.equal(daysLeftOn('2026-12-31T10:00:00.000Z'), 0)
  assert.equal(daysLeftOn('2027-02-01T10:00:00.000Z'), 0)
})

test('the last week warns', () => {
  assert.equal(isEndingSoon(LAST_WEEK + 1), false)
  assert.equal(isEndingSoon(LAST_WEEK), true)
})
