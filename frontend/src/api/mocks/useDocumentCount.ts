import { filter } from 'lodash-es'
import { useDocuments } from '@/api/mocks/useDocuments'

/** Number of documents the assistant can use: the analysed ones. */
export function useDocumentCount() {
  const { data: documents, isPending } = useDocuments()
  const known = filter(documents, { analysis: { status: 'done' } })

  return { data: documents && known.length, isPending }
}
