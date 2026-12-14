import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseAnswer, toPlainText } from './answerText.ts'

test('bold text and citations are separated from the text', () => {
  assert.deepEqual(parseAnswer('Entre **0 et 3 °C** [1].'), [
    { kind: 'text', value: 'Entre ' },
    { kind: 'strong', value: '0 et 3 °C' },
    { kind: 'text', value: ' ' },
    { kind: 'citation', value: '1' },
    { kind: 'text', value: '.' },
  ])
})

test('a mark that is still arriving is never shown', () => {
  assert.deepEqual(parseAnswer('Entre **0 et'), [
    { kind: 'text', value: 'Entre ' },
    { kind: 'strong', value: '0 et' },
  ])
  assert.deepEqual(parseAnswer('Entre **'), [{ kind: 'text', value: 'Entre ' }])
  assert.deepEqual(parseAnswer('Suivi [1'), [{ kind: 'text', value: 'Suivi ' }])
})

test('HTML in an answer stays text', () => {
  assert.deepEqual(parseAnswer('<b>non</b>'), [
    { kind: 'text', value: '<b>non</b>' },
  ])
})

test('the copied text has no mark', () => {
  assert.equal(toPlainText('Entre **0 et 3 °C** [1].'), 'Entre 0 et 3 °C.')
})
