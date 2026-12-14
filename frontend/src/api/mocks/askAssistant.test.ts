import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import type { AnswerEvent } from './answerEvent.ts'
import { askAssistant } from './askAssistant.ts'
import { readBalance, saveBalance } from './creditStore.ts'
import { fakeTabStorage } from './fakeTabStorage.ts'

const ACME = 1
const BALANCE = 10
const NO_WAIT = { search: 0, word: 0 }

async function ask(question: string, signal = new AbortController().signal) {
  const events: AnswerEvent[] = []

  for await (const event of askAssistant(ACME, question, signal, NO_WAIT)) {
    events.push(event)
  }

  return events
}

beforeEach(() => {
  fakeTabStorage()
  saveBalance(ACME, BALANCE)
})

test('an answer costs one credit', async () => {
  await ask('Qui ouvre la boutique le dimanche ?')

  assert.equal(readBalance(ACME), BALANCE - 1)
})

test('nothing found costs nothing', async () => {
  assert.deepEqual(await ask('Et pour le congélateur ?'), [
    { type: 'not_found' },
  ])
  assert.equal(readBalance(ACME), BALANCE)
})

test('a failure costs nothing, and the same question can be sent again', async () => {
  await assert.rejects(ask('Que faire en cas de panne ?'), { status: 502 })
  assert.equal(readBalance(ACME), BALANCE)

  const events = await ask('Que faire en cas de panne ?')
  assert.equal(events.at(-1)?.type, 'sources')
})

test('an answer stopped before its text costs nothing, one credit after', async () => {
  const early = new AbortController()
  early.abort()
  await assert.rejects(ask('Qui ouvre ?', early.signal))
  assert.equal(readBalance(ACME), BALANCE)

  const late = new AbortController()
  const answer = askAssistant(ACME, 'Qui ouvre ?', late.signal, NO_WAIT)
  await answer.next()
  late.abort()
  await assert.rejects(answer.next())
  assert.equal(readBalance(ACME), BALANCE - 1)
})

test('without credits, the question is refused', async () => {
  saveBalance(ACME, 0)

  await assert.rejects(ask('Qui ouvre ?'), { code: 'credits_exhausted' })
})
