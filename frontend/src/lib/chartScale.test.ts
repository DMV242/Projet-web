import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import { getTicks } from './chartScale.ts'

const examples = [
  { max: 0, ticks: '0 5 10' },
  { max: 24, ticks: '0 15 30' },
  { max: 30, ticks: '0 15 30' },
  { max: 137, ticks: '0 70 140' },
]

test('the ticks are round and cover the highest value', () => {
  assert.deepEqual(
    map(examples, ({ max }) => getTicks(max).join(' ')),
    map(examples, 'ticks'),
  )
})
