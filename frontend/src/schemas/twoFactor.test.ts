import assert from 'node:assert/strict'
import { test } from 'node:test'
import { recoveryCodeSchema, twoFactorCodeSchema } from './twoFactor.ts'

test('the code of the app needs its 6 digits', () => {
  assert.equal(twoFactorCodeSchema.safeParse({ code: '123456' }).success, true)
  assert.equal(twoFactorCodeSchema.safeParse({ code: '12345' }).success, false)
})

test('a recovery code is sent without the spaces around it', () => {
  assert.deepEqual(recoveryCodeSchema.parse({ recovery_code: ' 7KQ2-M9XD ' }), {
    recovery_code: '7KQ2-M9XD',
  })
  assert.equal(
    recoveryCodeSchema.safeParse({ recovery_code: ' ' }).success,
    false,
  )
})
