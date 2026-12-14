import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import type { AnswerEvent } from './answerEvent.ts'
import { exampleAnswers } from './exampleAnswers.ts'
import { streamAnswer } from './streamAnswer.ts'

const NO_WAIT = { search: 0, word: 0 }
const [example] = exampleAnswers

test('the text arrives in pieces, then the sources', async () => {
  const events: AnswerEvent[] = []
  const { signal } = new AbortController()

  for await (const event of streamAnswer(example.question, signal, NO_WAIT)) {
    events.push(event)
  }

  const last = events.pop()
  const text = map(events, 'text')

  assert.ok(text.length > 1)
  assert.equal(text.join(''), example.text)
  assert.deepEqual(last, { type: 'sources', sources: example.sources })
})

test('an aborted answer stops', async () => {
  const controller = new AbortController()
  const answer = streamAnswer(example.question, controller.signal, NO_WAIT)

  await answer.next()
  controller.abort()

  await assert.rejects(answer.next(), { name: 'AbortError' })
})
