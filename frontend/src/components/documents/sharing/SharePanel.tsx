import { AnimatePresence } from 'framer-motion'
import { map } from 'lodash-es'
import { useDocumentSharing } from '@/api/mocks/useDocumentSharing'
import { AccessBadge } from '@/components/documents/AccessBadge'
import { PersonRow } from '@/components/documents/sharing/PersonRow'
import { ShareForm } from '@/components/documents/sharing/ShareForm'
import { ShareRow } from '@/components/documents/sharing/ShareRow'
import { SharingSkeleton } from '@/components/documents/sharing/SharingSkeleton'
import { LoadError } from '@/components/LoadError'

interface SharePanelProps {
  documentId: number
}

/** The people who can read a document, and the form to add one. */
export function SharePanel({ documentId }: SharePanelProps) {
  const { data, isError, refetch } = useDocumentSharing(documentId)

  if (!data) {
    return isError ? <LoadError onRetry={refetch} /> : <SharingSkeleton />
  }

  const { owner, shares, candidates } = data

  return (
    <>
      {candidates.length > 0 ? (
        <ShareForm documentId={documentId} candidates={candidates} />
      ) : (
        <p className="text-[13px] text-muted-foreground">
          Tous vos collègues ont déjà accès à ce document.
        </p>
      )}
      <div>
        <h3 className="font-medium text-[13px] text-muted-foreground">
          Personnes ayant accès
        </h3>
        <ul className="mt-1 flex flex-col">
          <PersonRow person={owner} note="(vous)">
            <AccessBadge access="owner" />
          </PersonRow>
          <AnimatePresence initial={false}>
            {map(shares, (share) => (
              <ShareRow
                key={share.person.id}
                documentId={documentId}
                share={share}
              />
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </>
  )
}
