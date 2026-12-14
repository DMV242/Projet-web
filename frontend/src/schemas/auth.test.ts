import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import type { z } from 'zod'
import { loginSchema } from './auth.ts'

const invalidFields = (schema: z.ZodType, values: unknown) =>
  map(schema.safeParse(values).error?.issues, (issue) => issue.path.join('.'))

test('login needs an email and a password, whatever its length', () => {
  const values = { email: 'alice@exemple.fr', password: 'a', remember: true }

  assert.deepEqual(invalidFields(loginSchema, values), [])
  assert.deepEqual(
    invalidFields(loginSchema, { ...values, email: 'alice', password: '' }),
    ['email', 'password'],
  )
})
