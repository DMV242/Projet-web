import { join, map, replace, upperFirst } from 'lodash-es'
import type { ActivityLogResource } from '../api/generated/schemas/activityLogResource.zod.ts'
import { activityCategoryLabels, activityDescriptions } from './activity.ts'
import { describeChange } from './activityChange.ts'
import { getSubjectLabel } from './activitySubject.ts'

const HEADER = [
  'Date',
  'Auteur',
  'Catégorie',
  'Action',
  'Détail',
  'Élément visé',
  'Adresse IP',
]

// "14/12/2026 19:24:05": a spreadsheet reads it as a date.
const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'medium',
})

/** A name like "=1+1" must stay a text, not become a formula. */
const toCell = (value: string) =>
  `"${replace(replace(value, /^[=+\-@\t\r]/, "'$&"), /"/g, '""')}"`

const toRow = (cells: string[]) => join(map(cells, toCell), ';')

/** The log for a French spreadsheet: semicolons, and a mark for the accents. */
export function buildActivityCsv(logs: ActivityLogResource[]): string {
  const rows = map(logs, (log) => {
    const { category, text } = activityDescriptions[log.action]

    return toRow([
      dateFormatter.format(new Date(log.created_at)),
      log.author,
      activityCategoryLabels[category],
      upperFirst(text),
      log.change ? describeChange(log.change) : '',
      getSubjectLabel(log.subject),
      log.ip_address ?? '',
    ])
  })

  return `﻿${join([toRow(HEADER), ...rows], '\r\n')}\r\n`
}
