import assert from 'node:assert/strict'
import { test } from 'node:test'
import { describeChange } from './activityChange.ts'

test('a role change shows both roles', () => {
  assert.equal(
    describeChange({ from: ['member'], to: ['org_admin'] }),
    'Membre → Admin d’entreprise',
  )
})

test('a change of rights shows only what moved', () => {
  assert.equal(
    describeChange({
      from: ['documents.read', 'documents.write'],
      to: ['billing.read', 'documents.read'],
    }),
    'Ajoutés : Facturation en lecture · Retirés : Documents en écriture',
  )
  assert.equal(
    describeChange({ from: [], to: ['logs.read'] }),
    'Ajoutés : Journal en lecture',
  )
})
