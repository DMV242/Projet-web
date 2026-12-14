import { Trash2 } from 'lucide-react'
import type { DocumentSummary } from '@/api/mocks/document'
import { useTrashDocument } from '@/api/mocks/useDocumentActions'
import { IconAction } from '@/components/IconAction'

interface TrashButtonProps {
  document: Pick<DocumentSummary, 'id' | 'title'>
}

/** Without confirmation: the document can be restored. */
export function TrashButton({ document: { id, title } }: TrashButtonProps) {
  const { mutate, isPending, isError } = useTrashDocument()

  return (
    <IconAction
      icon={Trash2}
      label="Mettre à la corbeille"
      target={title}
      className="text-red-700 hover:bg-red-50 hover:text-red-700"
      isPending={isPending}
      hasFailed={isError}
      onClick={() => mutate(id)}
    />
  )
}
