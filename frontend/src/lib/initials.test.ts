import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getInitials } from './initials.ts'

test('keeps the first letter of the first two words', () => {
  assert.equal(getInitials('Boulangerie Martin'), 'BM')
  assert.equal(getInitials('élodie de la Tour'), 'ÉD')
  assert.equal(getInitials('Acme'), 'A')
  assert.equal(getInitials(''), '')
})
