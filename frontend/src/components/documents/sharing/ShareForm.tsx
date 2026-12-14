import { map } from 'lodash-es'
import { useState } from 'react'
import {
  type Person,
  type ShareRight,
  shareRightSchema,
} from '@/api/mocks/document'
import { useSaveShare } from '@/api/mocks/useDocumentSharing'
import { rightOptions } from '@/components/documents/sharing/rightOptions'
import { FormSelect } from '@/components/FormSelect'
import { LoadingButton } from '@/components/LoadingButton'
import { RefusalAlert } from '@/components/RefusalAlert'

interface ShareFormProps {
  documentId: number
  // The colleagues who can still get access.
  candidates: Person[]
}

export function ShareForm({ documentId, candidates }: ShareFormProps) {
  const { mutate, error, isPending } = useSaveShare(documentId)
  const [personId, setPersonId] = useState('')
  const [right, setRight] = useState<ShareRight>('read')

  const share = () =>
    mutate(
      { personId: Number(personId), right },
      { onSuccess: () => setPersonId('') },
    )

  return (
    <>
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-[1_1_200px]">
          <FormSelect
            label="Collègue"
            placeholder="Choisir un collègue"
            options={map(candidates, ({ id, name }) => ({
              value: String(id),
              label: name,
            }))}
            value={personId}
            disabled={isPending}
            onChange={setPersonId}
          />
        </div>
        <div className="w-[120px]">
          <FormSelect
            label="Droit"
            options={rightOptions}
            value={right}
            disabled={isPending}
            onChange={(value) => setRight(shareRightSchema.parse(value))}
          />
        </div>
        <LoadingButton
          isPending={isPending}
          disabled={personId === ''}
          onClick={share}
        >
          Partager
        </LoadingButton>
      </div>
      <RefusalAlert error={error} />
    </>
  )
}
