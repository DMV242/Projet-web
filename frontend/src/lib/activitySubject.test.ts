import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getSubjectLabel } from './activitySubject.ts'

test('a missing name has its own words', () => {
  const label = (type: string, name: string | null = null) =>
    getSubjectLabel({ type, id: 1, name })

  assert.equal(label('user', 'Bruno Leroy'), 'Bruno Leroy')
  assert.equal(label('organization'), 'Paramètres de l’entreprise')
  assert.equal(label('unknown'), '—')
  assert.equal(getSubjectLabel(null), '—')
})
