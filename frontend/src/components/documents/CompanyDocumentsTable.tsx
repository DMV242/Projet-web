import { map } from 'lodash-es'
import type { DocumentSummary } from '@/api/mocks/document'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate } from '@/lib/formatDate'
import { formatSize } from '@/lib/formatSize'

interface CompanyDocumentsTableProps {
  documents: DocumentSummary[]
}

export function CompanyDocumentsTable({
  documents,
}: CompanyDocumentsTableProps) {
  return (
    <Table className="min-w-[640px]">
      <TableHeader>
        <TableRow>
          <TableHead>Nom</TableHead>
          <TableHead>Propriétaire</TableHead>
          <TableHead>Ajouté le</TableHead>
          <TableHead>Taille</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(documents, ({ id, title, owner, created_at, size }) => (
          <TableRow key={id}>
            <TableCell className="break-all font-medium">{title}</TableCell>
            <TableCell className="text-muted-foreground">
              {owner.name}
            </TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDate(created_at)}
            </TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatSize(size)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
