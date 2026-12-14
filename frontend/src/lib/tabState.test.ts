import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isTabState, tabState } from './tabState.ts'

test('only a tab gives the state of a tab', () => {
  assert.equal(isTabState(tabState), true)
  assert.equal(isTabState(null), false)
  assert.equal(isTabState({ notice: 'email_verified' }), false)
})
