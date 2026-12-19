import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { filter, includes, map } from 'lodash-es'

const MAX_DURATION = 300
// The only ones that can take longer.
const CHARTS = ['grow', 'gauge']

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')
const animations = map(
  [...css.matchAll(/--animate-(\w+): \w+ (\d+)ms/g)],
  ([, name, duration]) => ({ name, duration: Number(duration) }),
)

test('no animation makes the user wait, except the charts', () => {
  const slow = filter(animations, ({ duration }) => duration > MAX_DURATION)

  assert.notEqual(animations.length, 0)
  assert.deepEqual(map(slow, 'name'), CHARTS)
})

test('every animation stops when the device asks for less motion', () => {
  const [, reduced] = css.split('prefers-reduced-motion')
  const moving = filter(
    animations,
    ({ name }) => !includes(reduced, `--animate-${name}: none`),
  )

  assert.deepEqual(moving, [])
})
