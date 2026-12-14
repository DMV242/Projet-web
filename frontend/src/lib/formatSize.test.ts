import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatSize } from './formatSize.ts'

const MEGABYTE = 1_048_576
const ONE_AND_A_HALF = 1.5

test('a small file is in Ko, a big one in Mo', () => {
  assert.equal(formatSize(0), '0 Ko')
  assert.equal(formatSize(1), '1 Ko')
  assert.equal(formatSize(MEGABYTE - 1), '1\u202f024 Ko')
  assert.equal(formatSize(MEGABYTE), '1 Mo')
  assert.equal(formatSize(MEGABYTE * ONE_AND_A_HALF), '1,5 Mo')
})
