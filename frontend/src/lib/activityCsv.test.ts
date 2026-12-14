import assert from 'node:assert/strict'
import { test } from 'node:test'
import { split } from 'lodash-es'
import type { ActivityLogResource } from '../api/generated/schemas/activityLogResource.zod.ts'
import { buildActivityCsv } from './activityCsv.ts'

const log: ActivityLogResource = {
  id: 1,
  action: 'role_changed',
  author: 'Alice Martin',
  subject: { type: 'user', id: 2, name: 'Bruno Leroy' },
  change: { from: ['member'], to: ['org_admin'] },
  ip_address: '203.0.113.7',
  created_at: '2026-12-03T12:00:00.000000Z',
}

const readLine = (values: Partial<ActivityLogResource> = {}) =>
  split(buildActivityCsv([{ ...log, ...values }]), '\r\n')[1]

test('a line has the words of the screen', () => {
  // The hour depends on the time zone of the machine.
  assert.match(
    readLine(),
    /^"03\/12\/2026 \d{2}:00:00";"Alice Martin";"Membre";"A changé le rôle";"Membre → Admin d’entreprise";"Bruno Leroy";"203\.0\.113\.7"$/,
  )
})

test('a name cannot become a formula nor break the line', () => {
  assert.match(readLine({ author: '=1+1' }), /;"'=1\+1";/)
  assert.match(readLine({ author: 'Al "x"; B' }), /;"Al ""x""; B";/)
})
