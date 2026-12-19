import type { DocumentResource } from '@/api/mocks/document'
import { RestartAnalysisButton } from '@/components/documents/RestartAnalysisButton'
import { ShareDialog } from '@/components/documents/sharing/ShareDialog'
import { TrashButton } from '@/components/documents/trash/TrashButton'
import { canEdit, canShare, canTrash } from '@/lib/documentRights'
import { useCurrentUser } from '@/session/useCurrentUser'

interface DocumentActionsProps {
  document: DocumentResource
}

/** What the user can do with a document, on its line. */
export function DocumentActions({ document }: DocumentActionsProps) {
  const user = useCurrentUser()

  return (
    <div className="flex justify-end gap-1">
      {canEdit(user, document) && document.analysis.status === 'failed' && (
        <RestartAnalysisButton document={document} />
      )}
      {canShare(user, document) && <ShareDialog document={document} />}
      {canTrash(user, document) && <TrashButton document={document} />}
    </div>
  )
}
