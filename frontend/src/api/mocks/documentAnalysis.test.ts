import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ANALYSIS_TIME, getAnalysis } from './documentAnalysis.ts'

const HALF = 0.5
const HALF_PROGRESS = 50
const start = new Date('2026-12-14T08:00:00.000Z')
const after = (time: number) => new Date(start.getTime() + time)

const analysis = {
  started_at: start.toISOString(),
  result: { status: 'failed' as const, reason: 'no_text' as const },
}

test('an analysis advances, then shows its result', () => {
  assert.deepEqual(getAnalysis(analysis, after(ANALYSIS_TIME * HALF)), {
    status: 'running',
    progress: HALF_PROGRESS,
  })
  assert.deepEqual(getAnalysis(analysis, after(ANALYSIS_TIME)), analysis.result)
})
