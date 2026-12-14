import { map } from 'lodash-es'
import { ChevronRight } from 'lucide-react'
import { generatePath, Link } from 'react-router'
import type { MemberResource } from '@/api/generated/schemas'
import { InitialsAvatar } from '@/components/InitialsAvatar'
import { MemberStatusDot } from '@/components/members/MemberStatusDot'
import { RoleBadge } from '@/components/members/RoleBadge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { paths } from '@/paths'

interface MembersTableProps {
  members: MemberResource[]
}

export function MembersTable({ members }: MembersTableProps) {
  return (
    <Table className="min-w-[720px]">
      <TableHeader>
        <TableRow>
          <TableHead>Nom</TableHead>
          <TableHead>E-mail</TableHead>
          <TableHead>Rôle</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead>
            <span className="sr-only">Fiche</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(members, (member) => (
          <TableRow key={member.id}>
            <TableCell>
              <div className="flex items-center gap-2.5 font-medium">
                <InitialsAvatar name={member.name} />
                {member.name}
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {member.email}
            </TableCell>
            <TableCell>
              <RoleBadge role={member.role} />
            </TableCell>
            <TableCell>
              <MemberStatusDot member={member} />
            </TableCell>
            <TableCell className="text-right">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-zinc-700"
              >
                <Link
                  to={generatePath(paths.member, {
                    memberId: String(member.id),
                  })}
                  aria-label={`Voir la fiche de ${member.name}`}
                >
                  Voir la fiche
                  <ChevronRight aria-hidden />
                </Link>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
