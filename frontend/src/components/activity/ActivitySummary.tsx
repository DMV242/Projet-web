import type { ActivityLogResource } from '@/api/generated/schemas'
import { Badge } from '@/components/ui/badge'
import {
  type ActivityCategory,
  activityCategoryLabels,
  activityDescriptions,
} from '@/lib/activity'
import { describeChange } from '@/lib/activityChange'

const badges = {
  member: 'success',
  organization: 'muted',
  security: 'dark',
} as const satisfies Record<ActivityCategory, string>

interface ActivitySummaryProps {
  log: ActivityLogResource
}

export function ActivitySummary({ log }: ActivitySummaryProps) {
  const { category, text } = activityDescriptions[log.action]

  return (
    <>
      <div className="flex items-center gap-1.5">
        <Badge variant={badges[category]}>
          {activityCategoryLabels[category]}
        </Badge>
        {text}
      </div>
      {log.change && (
        <p className="mt-1 text-muted-foreground text-xs">
          {describeChange(log.change)}
        </p>
      )}
    </>
  )
}
