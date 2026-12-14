import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getMemberStatus } from './memberStatus.ts'

test('a disabled account is shown as disabled first', () => {
  const status = (is_active: boolean, email_verified: boolean) =>
    getMemberStatus({ is_active, email_verified })

  assert.equal(status(true, true), 'active')
  assert.equal(status(true, false), 'unverified')
  assert.equal(status(false, true), 'disabled')
  assert.equal(status(false, false), 'disabled')
})
