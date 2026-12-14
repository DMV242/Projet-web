import { filter } from 'lodash-es'
import { FileText } from 'lucide-react'
import { useState } from 'react'
import { useDocuments } from '@/api/mocks/useDocuments'
import { DocumentsFrame } from '@/components/documents/DocumentsFrame'
import { DocumentsTable } from '@/components/documents/DocumentsTable'
import { ListContent } from '@/components/documents/ListContent'
import { EmptyState } from '@/components/EmptyState'

export function MyDocumentsPage() {
  const query = useDocuments()
  const [text, setText] = useState('')

  return (
    <DocumentsFrame text={text} onTextChange={setText}>
      <title>Documents · Nexora</title>
      <ListContent
        query={query}
        documents={query.data && filter(query.data, { access: 'owner' })}
        text={text}
        empty={
          <EmptyState icon={FileText} title="Aucun document">
            Les documents que vous ajouterez apparaîtront ici. Vous seul pourrez
            les lire, sauf si vous les partagez.
          </EmptyState>
        }
      >
        {(documents) => <DocumentsTable documents={documents} />}
      </ListContent>
    </DocumentsFrame>
  )
}
