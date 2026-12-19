import { map } from 'lodash-es'
import type { AdminUserResource } from '@/api/generated/schemas'
import { AccountStatusDialog } from '@/components/admin/AccountStatusDialog'
import { DeleteAccountDialog } from '@/components/admin/DeleteAccountDialog'
import { InitialsAvatar } from '@/components/InitialsAvatar'
import { MemberStatusDot } from '@/components/members/MemberStatusDot'
import { RoleBadge } from '@/components/members/RoleBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface AccountsTableProps {
  accounts: AdminUserResource[]
}

export function AccountsTable({ accounts }: AccountsTableProps) {
  return (
    <Table className="min-w-[860px]">
      <TableHeader>
        <TableRow>
          <TableHead>Nom</TableHead>
          <TableHead>Entreprise</TableHead>
          <TableHead>Rôle</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(accounts, (account) => (
          <TableRow key={account.id}>
            <TableCell>
              <div className="flex items-center gap-2.5">
                <InitialsAvatar name={account.name} />
                <div>
                  <p className="font-medium">{account.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {account.email}
                  </p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              {account.organization?.name}
              {!account.organization?.is_active && (
                <p className="text-muted-foreground text-xs">
                  Entreprise désactivée
                </p>
              )}
            </TableCell>
            <TableCell>
              <RoleBadge role={account.role} />
            </TableCell>
            <TableCell>
              <MemberStatusDot member={account} />
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-1.5">
                {/* The key closes the dialog once the status has changed. */}
                <AccountStatusDialog
                  key={String(account.is_active)}
                  account={account}
                />
                <DeleteAccountDialog account={account} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
