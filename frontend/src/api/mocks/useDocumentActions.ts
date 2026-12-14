import { compact, map } from 'lodash-es'
import type { ShareRight } from '@/api/mocks/document'
import { removeShare, saveShare } from '@/api/mocks/documentSharing'
import {
  addDocument,
  replaceFile,
  restartAnalysis,
  saveDetails,
} from '@/api/mocks/documentStore'
import {
  eraseDocument,
  restoreDocument,
  trashDocument,
} from '@/api/mocks/documentTrash'
import { useDocumentAction } from '@/api/mocks/useDocumentAction'
import type { FileRefusal } from '@/lib/checkFiles'
import type { DocumentDetailsValues } from '@/schemas/documentDetails'

/** Sends each file on its own, and gives back the ones that failed. */
export const useUploadDocuments = () =>
  useDocumentAction((user, files: File[]): FileRefusal[] =>
    compact(
      map(files, (file) => {
        try {
          addDocument(user, file)
        } catch {
          return {
            name: file.name,
            reason: 'L’envoi a échoué. Réessayez dans quelques instants.',
          }
        }
      }),
    ),
  )

export const useReplaceFile = (documentId: number) =>
  useDocumentAction((user, file: File) => replaceFile(user, documentId, file))

export const useSaveDetails = (documentId: number) =>
  useDocumentAction((user, values: DocumentDetailsValues) =>
    saveDetails(user, documentId, values),
  )

interface ShareValues {
  personId: number
  right: ShareRight
}

/** Gives access to a colleague, or changes their right. */
export const useSaveShare = (documentId: number) =>
  useDocumentAction((user, { personId, right }: ShareValues) =>
    saveShare(user, documentId, personId, right),
  )

export const useRemoveShare = (documentId: number) =>
  useDocumentAction((user, personId: number) =>
    removeShare(user, documentId, personId),
  )

export const useRestartAnalysis = () => useDocumentAction(restartAnalysis)
export const useTrashDocument = () => useDocumentAction(trashDocument)
export const useRestoreDocument = () => useDocumentAction(restoreDocument)
export const useEraseDocument = () => useDocumentAction(eraseDocument)
