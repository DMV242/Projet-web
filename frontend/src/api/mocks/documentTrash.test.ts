import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { filter, find, map } from 'lodash-es'
import { readSharing } from './documentSharing.ts'
import {
  readCompanyDocuments,
  readDocuments,
  replaceFile,
} from './documentStore.ts'
import {
  eraseDocument,
  readTrash,
  restoreDocument,
  trashDocument,
} from './documentTrash.ts'
import { fakeTabStorage } from './fakeTabStorage.ts'

const bruno = {
  id: 1,
  name: 'Bruno Leroy',
  email: 'bruno@exemple.fr',
  role: 'member' as const,
}
const admin = { ...bruno, role: 'org_admin' as const }
const TITLE = 'Contrat_fournisseur_farine.docx'

const getId = (title: string) =>
  find([...readCompanyDocuments(bruno), ...readTrash(admin)], { title })?.id ??
  0

beforeEach(fakeTabStorage)

test('a deleted document leaves the lists, then comes back with its shares', () => {
  const id = getId(TITLE)
  const { shares } = readSharing(bruno, id)

  trashDocument(bruno, id)
  assert.equal(find(readDocuments(bruno), { id }), undefined)
  assert.equal(find(readCompanyDocuments(bruno), { id }), undefined)
  assert.equal(readTrash(bruno)[0].title, TITLE)

  restoreDocument(bruno, id)
  assert.ok(shares.length > 0)
  assert.deepEqual(readSharing(bruno, id).shares, shares)
  assert.equal(find(readTrash(bruno), { id }), undefined)
})

test('a share in reading does not delete, an admin does', () => {
  const id = getId('Notes_reunion_equipe.txt')

  assert.throws(() => trashDocument(bruno, id), { status: 404 })
  trashDocument(admin, id)
  assert.equal(find(readTrash(bruno), { id }), undefined)
  assert.ok(find(readTrash(admin), { id }))
})

test('only the owner and an admin erase', () => {
  const theirs = getId('Tarifs_2024.pdf')
  const mine = getId('Devis_vitrine.pdf')

  assert.throws(() => eraseDocument(bruno, theirs), { status: 404 })
  eraseDocument(admin, theirs)
  eraseDocument(bruno, mine)
  assert.deepEqual(
    filter(map(readTrash(admin), 'id'), (id) => id === theirs || id === mine),
    [],
  )
})

test('a replaced file goes to the trash', () => {
  const id = getId(TITLE)

  replaceFile(bruno, id, { name: 'nouveau.pdf', size: 1 })

  const [old] = readTrash(bruno)
  assert.equal(old.title, TITLE)
  assert.notEqual(old.id, id)
})
