import { find } from 'lodash-es'
import { useParams } from 'react-router'
import { useDocuments } from '@/api/mocks/useDocuments'
import { Breadcrumb } from '@/components/Breadcrumb'
import { DemoBadge } from '@/components/DemoBadge'
import { DocumentDetailsForm } from '@/components/documents/DocumentDetailsForm'
import { DocumentFacts } from '@/components/documents/DocumentFacts'
import { DocumentSkeleton } from '@/components/documents/DocumentSkeleton'
import { ReplaceFile } from '@/components/documents/ReplaceFile'
import { FormatTile } from '@/components/FormatTile'
import { LoadError } from '@/components/LoadError'
import { canEdit } from '@/lib/documentRights'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

const CARD = 'min-w-0 rounded-[14px] border bg-card p-[18px] shadow-xs'

export function DocumentPage() {
  const user = useCurrentUser()
  const { documentId } = useParams()
  const { data: documents, isError, refetch } = useDocuments()

  if (!documents) {
    return isError ? <LoadError onRetry={refetch} /> : <DocumentSkeleton />
  }

  const document = find(documents, ({ id }) => String(id) === documentId)

  if (!document) {
    return <NotFoundPage />
  }

  return (
    <>
      <title>{`${document.title} · Nexora`}</title>
      <div className="flex flex-col gap-3">
        <Breadcrumb
          parent="Documents"
          to={paths.documents}
          current={document.title}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <FormatTile format={document.format} />
            <h1 className="min-w-0 break-all font-semibold text-2xl tracking-[-0.025em]">
              {document.title}
            </h1>
          </div>
          <DemoBadge />
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <section
          aria-label="Titre et description"
          className={`${CARD} flex-[2_1_420px]`}
        >
          {canEdit(user, document) ? (
            // A fresh form for each document.
            <DocumentDetailsForm key={document.id} document={document} />
          ) : (
            <>
              <h2 className="font-semibold text-[15px]">Description</h2>
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-normal">
                {document.description ?? 'Aucune description.'}
              </p>
            </>
          )}
        </section>
        <section
          aria-label="Informations"
          className={`${CARD} flex-[1_1_280px] py-2`}
        >
          <DocumentFacts document={document} />
          {canEdit(user, document) && <ReplaceFile documentId={document.id} />}
        </section>
      </div>
    </>
  )
}
