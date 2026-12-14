import { reject } from 'lodash-es'
import { Share2 } from 'lucide-react'
import { useState } from 'react'
import { useDocuments } from '@/api/mocks/useDocuments'
import { DocumentsFrame } from '@/components/documents/DocumentsFrame'
import { DocumentsTable } from '@/components/documents/DocumentsTable'
import { ListContent } from '@/components/documents/ListContent'
import { EmptyState } from '@/components/EmptyState'

export function SharedDocumentsPage() {
  const query = useDocuments()
  const [text, setText] = useState('')

  return (
    <DocumentsFrame text={text} onTextChange={setText}>
      <title>Documents partagés · Nexora</title>
      <ListContent
        query={query}
        documents={query.data && reject(query.data, { access: 'owner' })}
        text={text}
        empty={
          <EmptyState icon={Share2} title="Aucun document partagé avec vous">
            Quand un collègue vous partagera un document, il apparaîtra ici avec
            le droit qu’il vous a donné.
          </EmptyState>
        }
      >
        {(documents) => <DocumentsTable documents={documents} isShared />}
      </ListContent>
    </DocumentsFrame>
  )
}
