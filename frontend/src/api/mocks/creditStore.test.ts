import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { sumBy } from 'lodash-es'
import { getMonthStats } from '../../lib/creditUsage.ts'
import {
  buyPack,
  readBalance,
  readInvoices,
  readUsage,
  saveBalance,
  spendCredit,
} from './creditStore.ts'
import { fakeTabStorage } from './fakeTabStorage.ts'
import { packs } from './packs.ts'

const alice = { id: 1, name: 'Alice Martin', organization: { id: 1 } }
const BALANCE = 10
const [pack] = packs

beforeEach(() => {
  fakeTabStorage()
  saveBalance(alice, BALANCE)
})

test('the usage by member adds up to the usage of the month', () => {
  spendCredit(alice)
  const { days, members } = readUsage(alice)

  assert.equal(sumBy(members, 'credits'), getMonthStats(days).used)
})

test('a purchase adds its credits and gets the next invoice', () => {
  const first = buyPack(alice, pack)
  const second = buyPack(alice, pack)

  assert.equal(readBalance(alice), BALANCE + pack.credits + pack.credits)
  assert.match(first.invoice_number, /^FAC-\d{4}-014$/)
  assert.match(second.invoice_number, /^FAC-\d{4}-015$/)
  assert.deepEqual(readUsage(alice).last_purchase?.credits, pack.credits)
  assert.deepEqual(readInvoices(alice)[0], second)
})

test('a refused payment changes nothing', () => {
  sessionStorage.setItem('nexora.mocks.credits.refus', '1')

  assert.throws(() => buyPack(alice, pack), { code: 'payment_refused' })
  assert.equal(readBalance(alice), BALANCE)
})
