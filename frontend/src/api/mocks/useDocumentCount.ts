import { useQuery } from '@tanstack/react-query'
import { wait } from './wait.ts'

const DELAY = 400
const DOCUMENT_COUNT = 8

/** Number of documents the user can question: theirs and the shared ones. */
export const useDocumentCount = () =>
  useQuery({
    queryKey: ['mocks', 'document-count'],
    queryFn: async ({ signal }) => {
      await wait(DELAY, signal)
      return DOCUMENT_COUNT
    },
  })
