import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Role } from '../api/generated/schemas/role.zod.ts'
import { getMemberLimit } from './memberLimit.ts'

const ZOE_ID = 3

const account = (id: number, role: Role, is_active = true) => ({
  id,
  role,
  is_active,
})

const alice = account(1, 'org_admin')
const bruno = account(2, 'member')

test('an admin manages the other accounts without limit', () => {
  const zoe = account(ZOE_ID, 'org_admin')

  assert.equal(getMemberLimit(alice, bruno, [alice, bruno]), undefined)
  assert.equal(getMemberLimit(alice, zoe, [alice, zoe]), undefined)
})

test('a disabled admin does not replace the last one', () => {
  const zoe = account(ZOE_ID, 'org_admin', false)

  assert.equal(getMemberLimit(alice, alice, [alice, bruno, zoe]), 'last_admin')
})

test('my own account is limited when another admin is there', () => {
  const zoe = account(ZOE_ID, 'org_admin')

  assert.equal(getMemberLimit(alice, alice, [alice, zoe]), 'own_account')
})

test('a member never manages an admin', () => {
  assert.equal(getMemberLimit(bruno, alice, [alice, bruno]), 'admin_only')
})
