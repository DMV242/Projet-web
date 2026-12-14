import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Permission } from '../api/generated/schemas/permission.zod.ts'
import { canEdit, canShare } from './documentRights.ts'

const account = (...permissions: Permission[]) => ({ permissions })
const writer = account('documents.read', 'documents.write')

test('the owner and a share in writing can edit', () => {
  assert.equal(canEdit(writer, { access: 'owner' }), true)
  assert.equal(canEdit(writer, { access: 'write' }), true)
  assert.equal(canEdit(writer, { access: 'read' }), false)
})

test('only the owner shares', () => {
  assert.equal(canShare(writer, { access: 'owner' }), true)
  assert.equal(canShare(writer, { access: 'write' }), false)
  assert.equal(canShare(account('documents.read'), { access: 'owner' }), false)
})

test('nobody edits without the right of the company', () => {
  assert.equal(canEdit(account('documents.read'), { access: 'owner' }), false)
})
