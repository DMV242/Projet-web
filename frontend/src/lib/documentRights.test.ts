import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Permission } from '../api/generated/schemas/permission.zod.ts'
import { canEdit, canErase, canShare, canTrash } from './documentRights.ts'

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

test('an admin deletes any document, a member the ones they can write', () => {
  const member = { ...writer, id: 1, role: 'member' as const }
  const admin = { ...writer, id: 2, role: 'org_admin' as const }

  assert.equal(canTrash(member, { access: 'write' }), true)
  assert.equal(canTrash(member, { access: 'read' }), false)
  assert.equal(canTrash(admin, { access: 'read' }), true)
  assert.equal(canErase(member, { owner: { id: admin.id } }), false)
  assert.equal(canErase(member, { owner: { id: member.id } }), true)
  assert.equal(canErase(admin, { owner: { id: member.id } }), true)
})
