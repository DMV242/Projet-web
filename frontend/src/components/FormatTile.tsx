import { cn } from 'cn'
import type { DocumentFormat } from '@/api/mocks/document'

const colors: Record<DocumentFormat, string> = {
  pdf: 'bg-red-50 text-red-700',
  docx: 'bg-blue-50 text-blue-700',
  txt: 'bg-zinc-100 text-zinc-700',
}

interface FormatTileProps {
  format: DocumentFormat
}

/** Format of a document. Hidden from screen readers: the file name has it. */
export function FormatTile({ format }: FormatTileProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-[30px] shrink-0 items-center justify-center rounded-lg font-bold text-[9px] uppercase',
        colors[format],
      )}
    >
      {format}
    </span>
  )
}
