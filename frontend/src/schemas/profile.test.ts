import assert from 'node:assert/strict'
import { test } from 'node:test'
import { map } from 'lodash-es'
import { getProfileSchema } from './profile.ts'

const schema = getProfileSchema('bruno@acme.test')
const profile = {
  name: 'Bruno Leroy',
  email: 'bruno@acme.test',
  current_password: '',
}

const invalidFields = (values: unknown) =>
  map(schema.safeParse(values).error?.issues, (issue) => issue.path.join('.'))

test('changing the name does not need the password', () => {
  assert.deepEqual(invalidFields({ ...profile, name: 'Bruno' }), [])
  assert.deepEqual(invalidFields({ ...profile, name: '  ' }), ['name'])
})

test('changing the address needs the password', () => {
  const values = { ...profile, email: 'new@acme.test' }

  assert.deepEqual(invalidFields(values), ['current_password'])
  assert.deepEqual(
    invalidFields({ ...values, current_password: 'password' }),
    [],
  )
})
