import { map } from 'lodash-es'
import type { AdminOrganizationResource } from '@/api/generated/schemas'
import { OrganizationStatusDialog } from '@/components/admin/OrganizationStatusDialog'
import { StatusDot } from '@/components/StatusDot'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface OrganizationsTableProps {
  organizations: AdminOrganizationResource[]
}

export function OrganizationsTable({ organizations }: OrganizationsTableProps) {
  return (
    <Table className="min-w-[560px]">
      <TableHeader>
        <TableRow>
          <TableHead>Entreprise</TableHead>
          <TableHead>Membres</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(organizations, (organization) => (
          <TableRow key={organization.id}>
            <TableCell className="font-medium">{organization.name}</TableCell>
            <TableCell className="text-muted-foreground tabular-nums">
              {organization.members_count}
            </TableCell>
            <TableCell>
              <StatusDot color={organization.is_active ? 'success' : 'muted'}>
                {organization.is_active ? 'Active' : 'Désactivée'}
              </StatusDot>
            </TableCell>
            <TableCell className="text-right">
              {/* The key closes the dialog once the status has changed. */}
              <OrganizationStatusDialog
                key={String(organization.is_active)}
                organization={organization}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
