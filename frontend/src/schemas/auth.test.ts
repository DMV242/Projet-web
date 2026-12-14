import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import type { z } from 'zod'
import {
  acceptInvitationSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.ts'

const registration = {
  organization_name: 'Boulangerie Martin',
  name: 'Alice Martin',
  email: 'alice@exemple.fr',
  password: 'motdepasse12',
  password_confirmation: 'motdepasse12',
}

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

test('a new password needs 12 characters, nothing else', () => {
  const withPassword = (password: string) => ({
    ...registration,
    password,
    password_confirmation: password,
  })

  assert.deepEqual(invalidFields(registerSchema, registration), [])
  assert.deepEqual(invalidFields(registerSchema, withPassword('motdepasse1')), [
    'password',
  ])
})

test('registration reports a wrong confirmation along with the other errors', () => {
  assert.deepEqual(
    invalidFields(registerSchema, {
      ...registration,
      organization_name: '  ',
      password_confirmation: 'other',
    }),
    ['organization_name', 'password_confirmation'],
  )
})

test('a reset needs the same password twice', () => {
  const values = {
    password: 'motdepasse12',
    password_confirmation: 'motdepasse12',
  }

  assert.deepEqual(invalidFields(resetPasswordSchema, values), [])
  assert.deepEqual(
    invalidFields(resetPasswordSchema, {
      ...values,
      password_confirmation: 'motdepasse13',
    }),
    ['password_confirmation'],
  )
})

test('joining a team needs a name and the same password twice', () => {
  const values = {
    name: 'David Moreau',
    password: 'motdepasse12',
    password_confirmation: 'motdepasse12',
  }

  assert.deepEqual(invalidFields(acceptInvitationSchema, values), [])
  assert.deepEqual(
    invalidFields(acceptInvitationSchema, {
      ...values,
      name: ' ',
      password_confirmation: 'other',
    }),
    ['name', 'password_confirmation'],
  )
})
