import { fromPairs, isUndefined, omitBy } from 'lodash-es'
import { z } from 'zod'
import { ActivityAction } from '../api/generated/schemas/activityAction.zod.ts'
import type { ActivityLogsIndexParams } from '../api/generated/schemas/activityLogsIndexParams.zod.ts'
import { pageSchema } from './pageParam.ts'

/** Days of each period. The log itself is kept one year. */
export const periods = { '7': 7, '30': 30, '90': 90 } as const

// Filters live in the address: a filtered log can be shared or reloaded.
const schema = z.object({
  personne: z.coerce.number().int().positive().optional().catch(undefined),
  action: ActivityAction.optional().catch(undefined),
  periode: z.enum(['7', '30', '90']).optional().catch(undefined),
  page: pageSchema,
})

export type ActivityFilters = z.infer<typeof schema>

export const readActivityFilters = (search: URLSearchParams) =>
  schema.parse(fromPairs([...search]))

// This locale writes "2026-12-08", in the time zone of the user.
const dayFormatter = new Intl.DateTimeFormat('en-CA')

/** What the API expects. A period of 7 days counts today. */
export function getActivityParams(
  { personne, action, periode, page }: ActivityFilters,
  today = new Date(),
): ActivityLogsIndexParams {
  const firstDay = new Date(today)

  if (periode) {
    firstDay.setDate(firstDay.getDate() - periods[periode] + 1)
  }

  return omitBy(
    {
      user_id: personne,
      action,
      from: periode && dayFormatter.format(firstDay),
      page,
    },
    isUndefined,
  )
}
