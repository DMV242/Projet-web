import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getMonthDays, getMonthStats } from './creditUsage.ts'

const days = [
  { date: '2026-11-01', credits: 10 },
  { date: '2026-11-02', credits: 10 },
  // After the same day of last month: not compared.
  { date: '2026-11-03', credits: 90 },
  { date: '2026-12-01', credits: 5 },
  { date: '2026-12-02', credits: 20 },
]

test('the month is compared to the same days of the month before', () => {
  assert.deepEqual(getMonthStats(days), {
    used: 25,
    previous: 20,
    change: 25,
    average: 13,
  })
  assert.equal(getMonthDays(days).length, 2)
})

test('without usage, there is nothing to compare', () => {
  const none = { used: 0, previous: 0, change: undefined, average: 0 }

  assert.deepEqual(getMonthStats([]), none)
  assert.deepEqual(getMonthStats([{ date: '2026-12-01', credits: 0 }]), none)
})
