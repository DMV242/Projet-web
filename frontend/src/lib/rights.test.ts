import assert from 'node:assert/strict'
import { test } from 'node:test'
import { difference, flatMap } from 'lodash-es'
import { Permission } from '../api/generated/schemas/permission.zod.ts'
import { type RightsDomain, rightsDomains, setRight } from './rights.ts'

const documents: RightsDomain = {
  label: 'Documents',
  description: '',
  read: 'documents.read',
  write: 'documents.write',
}

test('every right of the API has its switch', () => {
  const shown = flatMap(rightsDomains, ({ read, write }) => [read, write])

  assert.deepEqual(difference(Permission.options, shown), [])
})

test('writing gives reading too', () => {
  assert.deepEqual(
    setRight(['logs.read'], documents, 'documents.write', true),
    ['logs.read', 'documents.read', 'documents.write'],
  )
})

test('without reading, writing goes away too', () => {
  const rights: Permission[] = ['documents.read', 'documents.write']

  assert.deepEqual(setRight(rights, documents, 'documents.read', false), [])
  assert.deepEqual(setRight(rights, documents, 'documents.write', false), [
    'documents.read',
  ])
})
