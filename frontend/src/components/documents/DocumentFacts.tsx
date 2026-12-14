import { map } from 'lodash-es'
import type { DocumentResource } from '@/api/mocks/document'
import { AccessBadge } from '@/components/documents/AccessBadge'
import { AnalysisStatus } from '@/components/documents/AnalysisStatus'
import { formatDate } from '@/lib/formatDate'
import { formatSize } from '@/lib/formatSize'

interface DocumentFactsProps {
  document: DocumentResource
}

/** What the server knows of a document: nobody can change it here. */
export function DocumentFacts({ document }: DocumentFactsProps) {
  const facts = [
    { label: 'Propriétaire', value: document.owner.name },
    { label: 'Votre accès', value: <AccessBadge access={document.access} /> },
    { label: 'Ajouté le', value: formatDate(document.created_at) },
    { label: 'Taille', value: formatSize(document.size) },
    {
      label: 'Analyse',
      value: <AnalysisStatus analysis={document.analysis} />,
    },
  ]

  return (
    <dl className="flex flex-col text-[13px]">
      {map(facts, ({ label, value }) => (
        <div
          key={label}
          className="flex items-start justify-between gap-4 border-zinc-100 border-b py-2.5 last:border-0"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
