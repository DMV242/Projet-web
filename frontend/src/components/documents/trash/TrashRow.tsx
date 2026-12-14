import { Lock, RotateCcw } from 'lucide-react'
import type { TrashedDocument } from '@/api/mocks/document'
import { useRestoreDocument } from '@/api/mocks/useDocumentActions'
import { DaysLeft } from '@/components/documents/trash/DaysLeft'
import { EraseDialog } from '@/components/documents/trash/EraseDialog'
import { LoadingButton } from '@/components/LoadingButton'
import { RefusalAlert } from '@/components/RefusalAlert'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import { canErase } from '@/lib/documentRights'
import { formatDate } from '@/lib/formatDate'
import { useCurrentUser } from '@/session/useCurrentUser'

interface TrashRowProps {
  document: TrashedDocument
}

export function TrashRow({ document }: TrashRowProps) {
  const user = useCurrentUser()
  const { mutate, error, isPending } = useRestoreDocument()
  const { id, title, deleted_at, deleted_by } = document

  return (
    <TableRow>
      <TableCell className="min-w-[180px] break-all font-medium">
        {title}
      </TableCell>
      <TableCell className="text-muted-foreground">
        {deleted_by.name}
        {deleted_by.id === user.id && ' (vous)'}
      </TableCell>
      <TableCell className="whitespace-nowrap text-muted-foreground">
        {formatDate(deleted_at)}
      </TableCell>
      <TableCell>
        <DaysLeft deletedAt={deleted_at} />
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1.5">
          <LoadingButton
            variant="outline"
            size="sm"
            aria-label={`Restaurer ${title}`}
            isPending={isPending}
            onClick={() => mutate(id)}
          >
            <span className="flex items-center gap-1.5">
              <RotateCcw aria-hidden />
              Restaurer
            </span>
          </LoadingButton>
          {canErase(user, document) ? (
            <EraseDialog document={document} />
          ) : (
            <Badge variant="muted">
              <Lock aria-hidden />
              Propriétaire ou admin
            </Badge>
          )}
        </div>
        <RefusalAlert error={error} />
      </TableCell>
    </TableRow>
  )
}
