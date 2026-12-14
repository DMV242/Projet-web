import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import { checkFiles } from './checkFiles.ts'

const MAX_SIZE = 10_485_760

const file = (name: string, size: number) =>
  new File([new Uint8Array(size)], name)

test('the three formats are accepted, whatever the case', () => {
  const { accepted, refusals } = checkFiles([
    file('a.txt', 1),
    file('b.PDF', MAX_SIZE),
    file('c.docx', 1),
  ])

  assert.deepEqual(map(accepted, 'name'), ['a.txt', 'b.PDF', 'c.docx'])
  assert.deepEqual(refusals, [])
})

test('a refused file has its reason and does not block the others', () => {
  const { accepted, refusals } = checkFiles([
    file('photo_four.heic', 1),
    file('plan.pdf', MAX_SIZE + 1),
    file('vide.txt', 0),
    file('notes.txt', 1),
  ])

  assert.deepEqual(map(accepted, 'name'), ['notes.txt'])
  assert.deepEqual(refusals, [
    {
      name: 'photo_four.heic',
      reason: 'Format refusé : seuls TXT, PDF et DOCX sont acceptés.',
    },
    { name: 'plan.pdf', reason: 'Fichier trop lourd : 10 Mo au maximum.' },
    { name: 'vide.txt', reason: 'Ce fichier est vide.' },
  ])
})
