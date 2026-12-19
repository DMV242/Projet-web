import { AnimatePresence } from 'framer-motion'
import { map } from 'lodash-es'
import type { DocumentSummary } from '@/api/mocks/document'
import { TrashButton } from '@/components/documents/trash/TrashButton'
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
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <AnimatePresence initial={false}>
          {map(documents, (document) => (
            <TableRow key={document.id}>
              <TableCell className="break-all font-medium">
                {document.title}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {document.owner.name}
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(document.created_at)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatSize(document.size)}
              </TableCell>
              <TableCell>
                <div className="flex justify-end">
                  <TrashButton document={document} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </AnimatePresence>
      </TableBody>
    </Table>
  )
}
