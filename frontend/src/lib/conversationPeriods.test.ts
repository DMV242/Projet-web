import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import { groupByPeriod } from './conversationPeriods.ts'

// Without time zone: the local time of the user.
const now = new Date('2026-12-14T09:00')
const talk = (title: string, date: string) => ({
  id: title,
  title,
  updated_at: new Date(date).toISOString(),
})

test('conversations are grouped by day, most recent first', () => {
  const groups = groupByPeriod(
    [
      talk('old', '2026-11-02T00:00'),
      talk('yesterday evening', '2026-12-13T23:59'),
      talk('this morning', '2026-12-14T08:00'),
      talk('last week', '2026-12-08T00:00'),
      talk('just now', '2026-12-14T09:00'),
    ],
    now,
  )

  assert.deepEqual(
    map(groups, ({ period, items }) => [period, map(items, 'title')]),
    [
      ['Aujourd’hui', ['just now', 'this morning']],
      ['Hier', ['yesterday evening']],
      ['7 derniers jours', ['last week']],
      ['Plus ancien', ['old']],
    ],
  )
})

test('without conversation, there is no period', () => {
  assert.deepEqual(groupByPeriod([], now), [])
})
