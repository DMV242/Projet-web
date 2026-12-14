import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getActivityParams, readActivityFilters } from './activityFilters.ts'

const read = (search: string) =>
  readActivityFilters(new URLSearchParams(search))

test('the filters come from the address', () => {
  assert.deepEqual(read('personne=12&action=logged_in&periode=30&page=2'), {
    personne: 12,
    action: 'logged_in',
    periode: '30',
    page: 2,
  })
})

test('a wrong value is ignored, not sent to the API', () => {
  const filters = read('personne=bruno&action=unknown&periode=8&page=-1')

  assert.deepEqual(getActivityParams(filters), { page: 1 })
})

test('a period of 7 days counts today', () => {
  const today = new Date('2026-12-14T10:00:00')

  assert.deepEqual(getActivityParams(read('periode=7'), today), {
    from: '2026-12-08',
    page: 1,
  })
})
