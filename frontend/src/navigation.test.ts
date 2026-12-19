import assert from 'node:assert/strict'
import { test } from 'node:test'
import { flatMap, map } from 'lodash-es'
import type { Permission } from './api/generated/schemas/permission.zod.ts'
import type { Role } from './api/generated/schemas/role.zod.ts'
import { canOpen, getNavigation } from './navigation.ts'

const account = (role: Role, permissions: Permission[] = []) => ({
  role,
  permissions,
})

const labels = (user: ReturnType<typeof account>) =>
  flatMap(getNavigation(user), ({ items }) => map(items, 'label'))

const member = account('member', ['documents.read', 'documents.write'])
const admin = account('org_admin', [
  'documents.read',
  'documents.write',
  'members.read',
  'members.write',
  'billing.read',
  'billing.write',
  'logs.read',
])
const platformAdmin = account('platform_admin')

test('each role has its own menu', () => {
  assert.deepEqual(labels(member), ['Chat', 'Documents', 'Corbeille'])
  assert.deepEqual(labels(admin), [
    'Chat',
    'Documents',
    'Corbeille',
    'Membres',
    'Crédits',
    'Factures',
    'Journal',
    'Paramètres',
  ])
  assert.deepEqual(labels(platformAdmin), ['Entreprises', 'Statistiques'])
})

test('a member sees an extra entry with the matching right', () => {
  const accountant = account('member', ['documents.read', 'billing.read'])

  assert.deepEqual(labels(accountant), [
    'Chat',
    'Documents',
    'Crédits',
    'Factures',
  ])
})

test('the chat needs the right to read documents', () => {
  const invited = account('member', ['members.read'])

  assert.deepEqual(labels(invited), ['Membres'])
  assert.equal(canOpen(invited, '/chat'), false)
})

test('a page out of the menu is refused, its sub-pages too', () => {
  assert.equal(canOpen(member, '/membres'), false)
  assert.equal(canOpen(member, '/membres/12'), false)
  assert.equal(canOpen(admin, '/membres/12'), true)
  assert.equal(canOpen(admin, '/entreprises/utilisateurs'), false)
  assert.equal(canOpen(platformAdmin, '/entreprises/utilisateurs'), true)
  assert.equal(canOpen(platformAdmin, '/documents'), false)
})

test('a page without entry is open to everyone', () => {
  assert.equal(canOpen(member, '/'), true)
  assert.equal(canOpen(member, '/compte'), true)
  assert.equal(canOpen(member, '/membres-inconnus'), true)
})
