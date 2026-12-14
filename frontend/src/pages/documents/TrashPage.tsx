import { AnimatePresence } from 'framer-motion'
import { map } from 'lodash-es'
import { Trash2 } from 'lucide-react'
import { useTrash } from '@/api/mocks/useDocuments'
import { DemoBadge } from '@/components/DemoBadge'
import { TrashRow } from '@/components/documents/trash/TrashRow'
import { EmptyState } from '@/components/EmptyState'
import { LoadError } from '@/components/LoadError'
import { PageHeader } from '@/components/PageHeader'
import { TableSkeleton } from '@/components/TableSkeleton'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TRASH_DAYS } from '@/lib/trash'

export function TrashPage() {
  const { data: documents, isError, refetch } = useTrash()

  return (
    <>
      <title>Corbeille · Nexora</title>
      <PageHeader
        title="Corbeille"
        description={`Suppression définitive automatique au bout de ${TRASH_DAYS} jours`}
      >
        <DemoBadge />
      </PageHeader>
      <section
        aria-label="Documents supprimés"
        className="rounded-[14px] border bg-card px-4 py-1.5 shadow-xs"
      >
        {!documents &&
          (isError ? (
            <LoadError onRetry={refetch} />
          ) : (
            <TableSkeleton label="Chargement de la corbeille…" />
          ))}
        {documents?.length === 0 && (
          <EmptyState icon={Trash2} title="La corbeille est vide">
            Un document supprimé reste ici {TRASH_DAYS} jours. Vous pouvez le
            restaurer pendant ce temps.
          </EmptyState>
        )}
        {documents && documents.length > 0 && (
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead>Supprimé par</TableHead>
                <TableHead>Le</TableHead>
                <TableHead>Reste</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false}>
                {map(documents, (document) => (
                  <TrashRow key={document.id} document={document} />
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        )}
      </section>
    </>
  )
}
