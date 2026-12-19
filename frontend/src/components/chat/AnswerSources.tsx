import { map } from 'lodash-es'
import type { Source } from '@/api/mocks/answerEvent'
import { getSourceId } from '@/components/chat/sourceId'
import { FormatTile } from '@/components/FormatTile'

interface AnswerSourcesProps {
  exchangeId: string
  sources: Source[]
}

export function AnswerSources({ exchangeId, sources }: AnswerSourcesProps) {
  return (
    <ul
      aria-label="Sources"
      className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-2"
    >
      {map(sources, ({ number, title, format, page, excerpt }) => (
        <li
          key={number}
          id={getSourceId(exchangeId, number)}
          className="flex animate-arrive gap-2.5 rounded-xl border p-3 transition-colors target:border-brand target:bg-brand-soft"
        >
          <FormatTile format={format} />
          <div className="min-w-0">
            <p className="break-words font-medium text-[13px]">
              [{number}] {title}
              {page !== null && ` · p.\u00a0${page}`}
            </p>
            <p className="mt-0.5 text-muted-foreground text-xs leading-[1.45]">
              « {excerpt} »
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
