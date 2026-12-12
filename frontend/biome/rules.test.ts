import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

// Each case breaks one team rule. The linter must report it and say what to do instead.
// Biome skips a broken plugin or a renamed rule quietly, so these tests guard our config.

const MAX_LINES = 300

function lint(code: string) {
  // Inside src/, so the same config applies as for real code.
  const folder = mkdtempSync('src/lint-test-')

  try {
    const file = join(folder, 'example.tsx')
    writeFileSync(file, code)
    const { status, stdout, stderr } = spawnSync(
      'node_modules/.bin/biome',
      ['lint', file],
      {
        encoding: 'utf8',
      },
    )

    return { status, output: stdout + stderr }
  } finally {
    rmSync(folder, { recursive: true })
  }
}

function assertReports(code: string, advice: RegExp) {
  const { status, output } = lint(code)

  assert.notEqual(status, 0, 'the linter should fail')
  assert.match(output, advice)
}

test('one component per file', () => {
  assertReports(
    'export const A = () => <p>a</p>\nexport function B() {\n  return <p>b</p>\n}\n',
    /Move each one to its own file/,
  )
})

test('a single component with a private helper is fine', () => {
  const { status, output } = lint(
    'const getName = () => "a"\n\nexport function A() {\n  return <p>{getName()}</p>\n}\n',
  )

  assert.equal(status, 0, output)
})

test('300 lines per file', () => {
  assertReports('export const a = 1\n'.repeat(MAX_LINES + 1), /lines/)
})

test('lodash instead of native collection methods', () => {
  assertReports(
    'export const a = (b: string[]) => b.map(String)\n',
    /from 'lodash-es'/,
  )
  assertReports('export const a = (b: object) => Object.keys(b)\n', /toPairs/)
  assertReports(
    'export const a = (b: object) => structuredClone(b)\n',
    /cloneDeep/,
  )
})

test('lodash-es instead of lodash', () => {
  assertReports(
    "import { map } from 'lodash'\nexport const a = map\n",
    /Import from 'lodash-es'/,
  )
})

test('generated hooks instead of fetch or axios', () => {
  assertReports("fetch('/api/health')\n", /generated React Query hooks/)
  assertReports(
    "import axios from 'axios'\nexport const a = axios\n",
    /generated React Query hooks/,
  )
})

test('shadcn/ui instead of native elements', () => {
  assertReports(
    'export const A = () => <button type="button">a</button>\n',
    /npx shadcn add button/,
  )
})

test('no magic numbers', () => {
  assertReports(
    'export const a = (b: number) => b > 18\n',
    /Extract it to a constant/,
  )
})
