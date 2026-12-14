import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { filter, find, keys, map, orderBy, sortBy } from 'lodash-es'
import {
  addDocument,
  readCompanyDocuments,
  readDocuments,
  readSharing,
  removeShare,
  restartAnalysis,
  saveDetails,
  saveShare,
} from './documentStore.ts'
import { fakeTabStorage } from './fakeTabStorage.ts'

const alice = { id: 1, name: 'Alice Martin', email: 'alice@exemple.fr' }

const getOwn = () =>
  find(readDocuments(alice), { title: 'Contrat_fournisseur_farine.docx' })
    ?.id ?? 0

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

test('an added file comes first, and its analysis runs', () => {
  addDocument(alice, { name: 'Tarifs.PDF', size: 1 })

  const [added] = readDocuments(alice)

  assert.equal(added.title, 'Tarifs.PDF')
  assert.equal(added.format, 'pdf')
  assert.equal(added.access, 'owner')
  assert.equal(added.analysis.status, 'running')
})

test('a failed analysis starts again', () => {
  const getFailed = () =>
    find(readDocuments(alice), { title: 'Scan_facture_four.pdf' })
  const failed = getFailed()

  assert.equal(failed?.analysis.status, 'failed')
  restartAnalysis(alice, failed.id)
  assert.equal(getFailed()?.analysis.status, 'running')
})

test('the new title is in the list, and an empty description is none', () => {
  const [{ id }] = readDocuments(alice)

  saveDetails(alice, id, { title: 'Stock', description: '' })

  const saved = find(readDocuments(alice), { id })
  assert.equal(saved?.title, 'Stock')
  assert.equal(saved?.description, null)
})

test('a share in reading changes nothing', () => {
  const { id } = find(readDocuments(alice), { access: 'read' }) ?? { id: 0 }

  assert.throws(() => restartAnalysis(alice, id), { status: 404 })
  assert.throws(() => saveDetails(alice, id, { title: 'A', description: '' }), {
    status: 404,
  })
})

test('a colleague gets access, another right, then loses it', () => {
  const id = getOwn()
  const [karim] = readSharing(alice, id).candidates

  saveShare(alice, id, karim.id, 'read')
  saveShare(alice, id, karim.id, 'write')
  const { shares, candidates } = readSharing(alice, id)
  assert.deepEqual(filter(shares, { person: karim }), [
    { person: karim, right: 'write' },
  ])
  assert.equal(find(candidates, karim), undefined)

  removeShare(alice, id, karim.id)
  assert.ok(find(readSharing(alice, id).candidates, karim))
})

test('only the owner sees and changes the sharing', () => {
  const { id } = find(readDocuments(alice), { access: 'write' }) ?? { id: 0 }

  assert.throws(() => readSharing(alice, id), { status: 404 })
  assert.throws(() => removeShare(alice, id, alice.id), { status: 404 })
})

test('what an older version wrote is replaced by the examples', () => {
  sessionStorage.setItem('nexora.mocks.documents.1', '[{"id":1}]')

  assert.ok(getOwn() > 0)
})
