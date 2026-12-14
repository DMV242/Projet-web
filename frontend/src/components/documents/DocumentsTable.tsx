import { map } from 'lodash-es'
import { generatePath, Link } from 'react-router'
import type { DocumentResource } from '@/api/mocks/document'
import { AccessBadge } from '@/components/documents/AccessBadge'
import { AnalysisStatus } from '@/components/documents/AnalysisStatus'
import { RestartAnalysisButton } from '@/components/documents/RestartAnalysisButton'
import { FormatTile } from '@/components/FormatTile'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { canEdit, canWriteDocuments } from '@/lib/documentRights'
import { formatDate } from '@/lib/formatDate'
import { formatSize } from '@/lib/formatSize'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

interface DocumentsTableProps {
  documents: DocumentResource[]
  // Adds the owner and the right received.
  isShared?: boolean
}

export function DocumentsTable({
  documents,
  isShared = false,
}: DocumentsTableProps) {
  const user = useCurrentUser()
  const hasActions = canWriteDocuments(user)

  return (
    <Table className="min-w-[720px]">
      <TableHeader>
        <TableRow>
          <TableHead>Nom</TableHead>
          {isShared && (
            <>
              <TableHead>Propriétaire</TableHead>
              <TableHead>Droit</TableHead>
            </>
          )}
          <TableHead>Ajouté le</TableHead>
          <TableHead>Taille</TableHead>
          <TableHead>Analyse</TableHead>
          {hasActions && <TableHead className="text-right">Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {map(documents, (document) => (
          <TableRow key={document.id}>
            <TableCell>
              <div className="flex items-center gap-2.5 font-medium">
                <FormatTile format={document.format} />
                <Link
                  to={generatePath(paths.document, {
                    documentId: String(document.id),
                  })}
                  className="break-all rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/25"
                >
                  {document.title}
                </Link>
              </div>
            </TableCell>
            {isShared && (
              <>
                <TableCell>{document.owner.name}</TableCell>
                <TableCell>
                  <AccessBadge access={document.access} />
                </TableCell>
              </>
            )}
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDate(document.created_at)}
            </TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatSize(document.size)}
            </TableCell>
            <TableCell>
              <AnalysisStatus analysis={document.analysis} />
            </TableCell>
            {hasActions && (
              <TableCell>
                <div className="flex justify-end gap-1">
                  {canEdit(user, document) &&
                    document.analysis.status === 'failed' && (
                      <RestartAnalysisButton document={document} />
                    )}
                </div>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
