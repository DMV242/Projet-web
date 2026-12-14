import assert from 'node:assert/strict'
import { test } from 'node:test'
import { searchText } from './searchText.ts'

const names = ['Chloé Petit', 'Théo Moreau', 'Alice Martin']
const search = (text: string) => searchText(names, text, (name) => name)

test('accents and case do not matter', () => {
  assert.deepEqual(search('CHLOE'), ['Chloé Petit'])
  assert.deepEqual(search('théo'), ['Théo Moreau'])
})

test('every word must be there, in any order', () => {
  assert.deepEqual(search('martin ali'), ['Alice Martin'])
  assert.deepEqual(search('martin theo'), [])
})

test('an empty search keeps everything', () => {
  assert.deepEqual(search('  '), names)
})
