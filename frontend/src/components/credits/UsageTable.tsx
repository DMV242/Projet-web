import { map, reverse } from 'lodash-es'
import type { DayUsage } from '@/api/mocks/credits'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatLongDay } from '@/lib/days'

interface UsageTableProps {
  days: DayUsage[]
}

/** The values of the chart, for the keyboard and the screen readers. */
export function UsageTable({ days }: UsageTableProps) {
  return (
    <div className="max-h-[228px] overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Jour</TableHead>
            <TableHead className="text-right">Crédits</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {map(reverse([...days]), ({ date, credits }) => (
            <TableRow key={date}>
              <TableCell className="py-2">{formatLongDay(date)}</TableCell>
              <TableCell className="py-2 text-right font-medium tabular-nums">
                {credits}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
