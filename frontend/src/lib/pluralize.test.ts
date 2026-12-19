import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pluralize } from './pluralize.ts'

test('the plural starts at two', () => {
  assert.equal(pluralize(0, 'membre'), '0 membre')
  assert.equal(pluralize(1, 'membre'), '1 membre')
  assert.equal(pluralize(2, 'membre'), '2 membres')
})
