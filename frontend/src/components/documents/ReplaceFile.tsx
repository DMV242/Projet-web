import { forEach } from 'lodash-es'
import { useState } from 'react'
import { useReplaceFile } from '@/api/mocks/useDocumentActions'
import { FilePickerButton } from '@/components/documents/FilePickerButton'
import { FileRefusals } from '@/components/documents/FileRefusals'
import { RefusalAlert } from '@/components/RefusalAlert'
import { checkFiles, type FileRefusal } from '@/lib/checkFiles'

interface ReplaceFileProps {
  documentId: number
}

export function ReplaceFile({ documentId }: ReplaceFileProps) {
  const { mutate, error, isPending } = useReplaceFile(documentId)
  const [refusals, setRefusals] = useState<FileRefusal[]>([])

  const replace = (files: Iterable<File>) => {
    const checked = checkFiles(files)

    setRefusals(checked.refusals)
    forEach(checked.accepted, (file) => mutate(file))
  }

  return (
    <div className="flex flex-col items-start gap-2 border-zinc-100 border-t py-3">
      <FilePickerButton isPending={isPending} onPick={replace}>
        Remplacer le fichier
      </FilePickerButton>
      <p className="text-muted-foreground text-xs leading-normal">
        Le titre et les partages restent. L’ancien fichier va à la corbeille.
      </p>
      <FileRefusals refusals={refusals} />
      <RefusalAlert error={error} />
    </div>
  )
}
