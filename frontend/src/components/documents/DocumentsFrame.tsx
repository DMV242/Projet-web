import { filter, sumBy } from 'lodash-es'
import type { ReactNode } from 'react'
import { useCompanyDocuments, useDocuments } from '@/api/mocks/useDocuments'
import { DemoBadge } from '@/components/DemoBadge'
import { PageHeader } from '@/components/PageHeader'
import { PageTab } from '@/components/PageTab'
import { SearchField } from '@/components/SearchField'
import { Skeleton } from '@/components/ui/skeleton'
import { formatSize } from '@/lib/formatSize'
import { pluralize } from '@/lib/pluralize'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

interface DocumentsFrameProps {
  // Text searched in the titles.
  text: string
  onTextChange: (text: string) => void
  // Between the title and the lists.
  banner?: ReactNode
  children: ReactNode
}

/** Title, tabs and card shared by the three lists of documents. */
export function DocumentsFrame({
  text,
  onTextChange,
  banner,
  children,
}: DocumentsFrameProps) {
  const isAdmin = useCurrentUser().role === 'org_admin'
  const { data: documents, isPending } = useDocuments()
  const { data: companyDocuments } = useCompanyDocuments()
  const mine = filter(documents, { access: 'owner' })

  return (
    <>
      <PageHeader
        title="Documents"
        description={
          isPending ? (
            <Skeleton className="h-5 w-36" />
          ) : (
            documents &&
            `${pluralize(mine.length, 'document')} à vous · ${formatSize(sumBy(mine, 'size'))}`
          )
        }
      >
        <DemoBadge />
      </PageHeader>
      {banner}
      <section
        data-slot="page-frame"
        className="rounded-[14px] border bg-card px-4 pt-3.5 pb-1.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2">
          <nav
            aria-label="Listes de documents"
            className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[10px] bg-zinc-100 p-[3px]"
          >
            <PageTab to={paths.documents}>
              Mes documents
              <span className="text-muted-foreground">
                {documents && mine.length}
              </span>
            </PageTab>
            <PageTab to={paths.sharedDocuments}>
              Partagés avec moi
              <span className="text-muted-foreground">
                {documents && documents.length - mine.length}
              </span>
            </PageTab>
            {isAdmin && (
              <PageTab to={paths.companyDocuments}>
                Toute l’entreprise
                <span className="text-muted-foreground">
                  {companyDocuments?.length}
                </span>
              </PageTab>
            )}
          </nav>
          <SearchField
            label="Filtrer par titre"
            value={text}
            onChange={onTextChange}
          />
        </div>
        {children}
      </section>
    </>
  )
}
