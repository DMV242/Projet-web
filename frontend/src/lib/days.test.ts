import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDay, getRecentDays, toDay } from './days.ts'

test('the days go from the first of last month to today', () => {
  const days = getRecentDays(new Date('2027-01-03T12:00:00'))
  const DECEMBER_AND_THREE = 34

  assert.equal(days[0], '2026-12-01')
  assert.equal(days.at(-1), '2027-01-03')
  assert.equal(days.length, DECEMBER_AND_THREE)
})

test('a day keeps its number in every time zone', () => {
  assert.equal(toDay(new Date('2026-03-05T23:30:00')), '2026-03-05')
  assert.equal(formatDay('2026-03-05'), '5 mars')
})
