import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getReturnTo } from './returnTo.ts'

test('the login goes back to the page asked first', () => {
  const state = { from: { pathname: '/documents', search: '?page=2' } }

  assert.equal(getReturnTo(state), '/documents?page=2')
})

test('without a page asked first, the login opens the home page', () => {
  assert.equal(getReturnTo(null), '/')
  assert.equal(getReturnTo({ from: 'elsewhere' }), '/')
})
