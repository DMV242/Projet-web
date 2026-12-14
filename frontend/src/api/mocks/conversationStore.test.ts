import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { filter } from 'lodash-es'
import { startExchange } from '../../lib/exchange.ts'
import {
  readConversation,
  readConversations,
  saveConversation,
} from './conversationStore.ts'

const ALICE = 1
const BRUNO = 2

const conversation = {
  id: 'new',
  title: 'Qui ouvre ?',
  updated_at: '2026-12-14T08:00:00.000Z',
  exchanges: [{ ...startExchange('Qui ouvre ?'), status: 'done' as const }],
}

// Node has no tab: a map is enough to stand for its storage.
beforeEach(() => {
  const values = new Map<string, string>()

  globalThis.sessionStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  } as unknown as Storage
})

test('a saved conversation is found again, once', () => {
  saveConversation(BRUNO, conversation)
  saveConversation(BRUNO, { ...conversation, title: 'Changed' })

  assert.equal(readConversation(BRUNO, 'new')?.title, 'Changed')
  assert.equal(filter(readConversations(BRUNO), { id: 'new' }).length, 1)
})

test('nobody else reads it', () => {
  saveConversation(BRUNO, conversation)

  assert.equal(readConversation(ALICE, 'new'), undefined)
})

test('an answer cut by a reload is stopped', () => {
  saveConversation(BRUNO, {
    ...conversation,
    exchanges: [startExchange('Qui ouvre ?')],
  })

  assert.equal(readConversation(BRUNO, 'new')?.exchanges[0].status, 'stopped')
})
