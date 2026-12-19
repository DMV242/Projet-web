import { FileText, Lock } from 'lucide-react'
import { useState } from 'react'
import { useCompanyDocuments } from '@/api/mocks/useDocuments'
import { CompanyDocumentsTable } from '@/components/documents/CompanyDocumentsTable'
import { DocumentsFrame } from '@/components/documents/DocumentsFrame'
import { ListContent } from '@/components/documents/ListContent'
import { EmptyState } from '@/components/EmptyState'
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage'
import { useCurrentUser } from '@/session/useCurrentUser'

export function CompanyDocumentsPage() {
  const isAdmin = useCurrentUser().role === 'org_admin'
  const query = useCompanyDocuments()
  const [text, setText] = useState('')

  if (!isAdmin) {
    return <ForbiddenPage />
  }

  return (
    <DocumentsFrame text={text} onTextChange={setText}>
      <title>Documents de l’entreprise · Nexora</title>
      <p className="mt-1 mb-2 flex gap-2.5 rounded-[10px] border bg-zinc-50 px-3.5 py-3 text-[13px] text-zinc-700">
        <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        Vue administrateur : vous voyez quels documents existent, jamais leur
        contenu.
      </p>
      <ListContent
        query={query}
        documents={query.data}
        text={text}
        empty={
          <EmptyState icon={FileText} title="Aucun document">
            Les documents ajoutés par les membres apparaîtront ici.
          </EmptyState>
        }
      >
        {(documents) => <CompanyDocumentsTable documents={documents} />}
      </ListContent>
    </DocumentsFrame>
  )
}
