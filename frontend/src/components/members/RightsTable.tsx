import { compact, map } from 'lodash-es'
import type { Permission } from '@/api/generated/schemas'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { rightsDomains, setRight } from '@/lib/rights'

interface RightsTableProps {
  rights: Permission[]
  disabled: boolean
  onChange: (rights: Permission[]) => void
}

export function RightsTable({ rights, disabled, onChange }: RightsTableProps) {
  return (
    <Table className="min-w-[480px]">
      <TableHeader>
        <TableRow>
          <TableHead>Domaine</TableHead>
          <TableHead className="text-center">Lecture</TableHead>
          <TableHead className="text-center">Écriture</TableHead>
          <TableHead>Ce que cela ouvre</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(rightsDomains, (domain) => (
          <TableRow key={domain.label}>
            <TableCell className="font-medium">{domain.label}</TableCell>
            {map(compact([domain.read, domain.write]), (right) => (
              <TableCell key={right} className="text-center">
                <Switch
                  aria-label={`${domain.label}, ${right === domain.read ? 'lecture' : 'écriture'}`}
                  className="align-middle"
                  checked={rights.includes(right)}
                  disabled={disabled}
                  onCheckedChange={(isGranted) =>
                    onChange(setRight(rights, domain, right, isGranted))
                  }
                />
              </TableCell>
            ))}
            {!domain.write && (
              <TableCell className="text-center text-muted-foreground">
                —
              </TableCell>
            )}
            <TableCell className="text-muted-foreground">
              {domain.description}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
