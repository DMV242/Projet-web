import { includes, toLower } from 'lodash-es'
import type { Analysis, AnalysisResult, StoredDocument } from './document.ts'

export const ANALYSIS_TIME = 8000
const MAX_PROGRESS = 100

/** A name with "scan" shows the failure: see README.md. */
export const getExpectedResult = (title: string): AnalysisResult =>
  includes(toLower(title), 'scan')
    ? { status: 'failed', reason: 'no_text' }
    : { status: 'done' }

/** State of an analysis at a given time. */
export function getAnalysis(
  { started_at, result }: StoredDocument['analysis'],
  now: Date,
): Analysis {
  const elapsed = now.getTime() - new Date(started_at).getTime()

  return elapsed >= ANALYSIS_TIME
    ? result
    : {
        status: 'running',
        progress: Math.floor((elapsed / ANALYSIS_TIME) * MAX_PROGRESS),
      }
}
