import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { filter, find } from 'lodash-es'
import { readSharing, removeShare, saveShare } from './documentSharing.ts'
import { readDocuments } from './documentStore.ts'
import { fakeTabStorage } from './fakeTabStorage.ts'

const alice = { id: 1, name: 'Alice Martin', email: 'alice@exemple.fr' }

const getOwn = () => find(readDocuments(alice), { access: 'owner' })?.id ?? 0

beforeEach(fakeTabStorage)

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
