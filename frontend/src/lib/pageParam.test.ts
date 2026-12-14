import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readPage } from './pageParam.ts'

test('a missing or wrong page gives the first one', () => {
  const read = (search: string) => readPage(new URLSearchParams(search))

  assert.equal(read('page=2'), 2)
  assert.equal(read(''), 1)
  assert.equal(read('page=-3'), 1)
  assert.equal(read('page=abc'), 1)
})
