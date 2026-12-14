import type { TrashedDocument } from '@/api/mocks/document'
import { useEraseDocument } from '@/api/mocks/useDocumentActions'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'

interface EraseDialogProps {
  document: TrashedDocument
}

export function EraseDialog({ document: { id, title } }: EraseDialogProps) {
  const { mutate, error, isPending, reset } = useEraseDocument()

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Supprimer définitivement ${title}`}
          className="text-red-700 hover:bg-red-50 hover:text-red-700"
        >
          Supprimer définitivement
        </Button>
      }
      title="Supprimer définitivement ?"
      description={`« ${title} » et son analyse seront effacés. Cette action est irréversible : l’assistant ne pourra plus citer ce document.`}
      confirmLabel="Supprimer"
      variant="destructive"
      error={error}
      isPending={isPending}
      onConfirm={() => mutate(id)}
      onReset={reset}
    />
  )
}
