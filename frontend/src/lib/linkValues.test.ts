import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getLinkValue } from './linkValues.ts'

test('reads the encoded values after the hash', () => {
  const hash = '#token=a%2Bb%3D&email=alice%40acme.test'

  assert.equal(getLinkValue(hash, 'token'), 'a+b=')
  assert.equal(getLinkValue(hash, 'email'), 'alice@acme.test')
})

test('a link without the value gives nothing', () => {
  assert.equal(getLinkValue('', 'token'), undefined)
  assert.equal(getLinkValue('#email=a', 'token'), undefined)
})
