import { cn } from 'cn'
import { Upload } from 'lucide-react'
import { type DragEvent, useState } from 'react'
import { useUploadDocuments } from '@/api/mocks/useDocumentActions'
import { FilePickerButton } from '@/components/documents/FilePickerButton'
import { FileRefusals } from '@/components/documents/FileRefusals'
import { checkFiles, type FileRefusal } from '@/lib/checkFiles'
import { pluralize } from '@/lib/pluralize'

/** Adds documents, dropped here or chosen in the computer. */
export function UploadZone() {
  const [isOver, setIsOver] = useState(false)
  const [refusals, setRefusals] = useState<FileRefusal[]>([])
  const { mutate, isPending, variables } = useUploadDocuments()

  const upload = (files: Iterable<File>) => {
    const checked = checkFiles(files)

    setRefusals(checked.refusals)
    if (checked.accepted.length > 0) {
      mutate(checked.accepted, {
        onSuccess: (failures) =>
          setRefusals([...checked.refusals, ...failures]),
      })
    }
  }

  const drop = (event: DragEvent) => {
    event.preventDefault()
    setIsOver(false)
    if (!isPending) {
      upload(event.dataTransfer.files)
    }
  }

  return (
    <div className="flex flex-wrap gap-3.5">
      <section
        aria-label="Ajouter des documents"
        onDragOver={(event) => {
          // Without it, the browser opens the file.
          event.preventDefault()
          setIsOver(true)
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={drop}
        className={cn(
          'flex min-w-0 flex-[2_1_420px] flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-orange-300 border-dashed bg-orange-50/50 px-[18px] py-4 transition-colors',
          isOver && 'border-brand bg-orange-100',
        )}
      >
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-card text-primary transition-transform',
            isOver && '-translate-y-1',
          )}
        >
          <Upload aria-hidden className="size-5" />
        </span>
        <div className="min-w-0 flex-[1_1_180px]">
          <h2 className="font-semibold text-sm">
            {isPending
              ? `Envoi de ${pluralize(variables.length, 'fichier')}…`
              : 'Glissez-déposez vos fichiers ici'}
          </h2>
          <p className="text-[13px] text-muted-foreground">
            TXT, PDF ou DOCX · 10 Mo maximum par fichier
          </p>
        </div>
        <FilePickerButton isPending={isPending} multiple onPick={upload}>
          Parcourir
        </FilePickerButton>
      </section>
      <FileRefusals refusals={refusals} />
    </div>
  )
}
