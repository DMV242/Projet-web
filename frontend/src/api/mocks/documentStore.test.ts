import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { filter, find, keys, map, orderBy, sortBy } from 'lodash-es'
import { readCompanyDocuments, readDocuments } from './documentStore.ts'
import { fakeTabStorage } from './fakeTabStorage.ts'

const alice = { id: 1, name: 'Alice Martin' }

beforeEach(fakeTabStorage)

test('a user reads their documents and the shared ones, with their right', () => {
  const documents = readDocuments(alice)

  assert.deepEqual(
    filter(documents, { access: 'owner' }),
    filter(documents, { owner: alice }),
  )
  assert.equal(
    find(documents, { owner: { name: 'Chloé Petit' } })?.access,
    'write',
  )
  assert.equal(
    find(documents, { owner: { name: 'Karim Benali' } })?.access,
    'read',
  )
})

test('a private document of a colleague is only in the company list', () => {
  const title = 'Bulletins_salaire_nov.pdf'

  assert.equal(find(readDocuments(alice), { title }), undefined)
  assert.ok(find(readCompanyDocuments(alice), { title }))
})

test('the company list says nothing of the content', () => {
  assert.deepEqual(sortBy(keys(readCompanyDocuments(alice)[0])), [
    'created_at',
    'id',
    'owner',
    'size',
    'title',
  ])
})

test('the newest document comes first', () => {
  const dates = map(readDocuments(alice), 'created_at')

  assert.deepEqual(dates, orderBy(dates, [], 'desc'))
})
