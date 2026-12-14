import { map } from 'lodash-es'
import type { ActivityLogResource } from '@/api/generated/schemas'
import { ActivitySummary } from '@/components/activity/ActivitySummary'
import { InitialsAvatar } from '@/components/InitialsAvatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getSubjectLabel } from '@/lib/activitySubject'
import { formatDateTime } from '@/lib/formatDate'

interface ActivityTableProps {
  logs: ActivityLogResource[]
}

export function ActivityTable({ logs }: ActivityTableProps) {
  return (
    <Table className="min-w-[860px]">
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Auteur</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Élément visé</TableHead>
          <TableHead>Adresse IP</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(logs, (log) => (
          <TableRow key={log.id}>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDateTime(log.created_at)}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2 font-medium">
                <InitialsAvatar
                  name={log.author}
                  className="size-6 text-[10px]"
                />
                {log.author}
              </div>
            </TableCell>
            <TableCell>
              <ActivitySummary log={log} />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {getSubjectLabel(log.subject)}
            </TableCell>
            <TableCell className="text-muted-foreground tabular-nums">
              {log.ip_address ?? '—'}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
