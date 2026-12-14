import assert from 'node:assert/strict'
import { test } from 'node:test'
import { documentDetailsSchema } from './documentDetails.ts'

test('the title is required, the description is not', () => {
  const { success, error } = documentDetailsSchema.safeParse({
    title: '  ',
    description: '',
  })

  assert.equal(success, false)
  assert.equal(error?.issues[0].message, 'Donnez un titre au document.')
  assert.deepEqual(
    documentDetailsSchema.parse({ title: ' Bail ', description: '' }),
    { title: 'Bail', description: '' },
  )
})
