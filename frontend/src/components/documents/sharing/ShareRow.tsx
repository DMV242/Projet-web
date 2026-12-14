import { type Share, shareRightSchema } from '@/api/mocks/document'
import { useRemoveShare, useSaveShare } from '@/api/mocks/useDocumentSharing'
import { PersonRow } from '@/components/documents/sharing/PersonRow'
import { rightOptions } from '@/components/documents/sharing/rightOptions'
import { FormSelect } from '@/components/FormSelect'
import { LoadingButton } from '@/components/LoadingButton'
import { RefusalAlert } from '@/components/RefusalAlert'
import { Spinner } from '@/components/ui/spinner'

interface ShareRowProps {
  documentId: number
  share: Share
}

/** A colleague who has access: their right can change, or go away. */
export function ShareRow({
  documentId,
  share: { person, right },
}: ShareRowProps) {
  const save = useSaveShare(documentId)
  const remove = useRemoveShare(documentId)
  const isPending = save.isPending || remove.isPending
  const error = save.error ?? remove.error

  return (
    <>
      <PersonRow person={person}>
        {save.isPending && <Spinner />}
        <div className="w-[110px]">
          <FormSelect
            label={`Droit de ${person.name}`}
            isLabelHidden
            options={rightOptions}
            // The new right shows at once.
            value={save.isPending ? save.variables.right : right}
            disabled={isPending}
            onChange={(value) =>
              save.mutate({
                personId: person.id,
                right: shareRightSchema.parse(value),
              })
            }
          />
        </div>
        <LoadingButton
          variant="ghost"
          size="sm"
          className="text-red-700 hover:bg-red-50 hover:text-red-700"
          aria-label={`Retirer l’accès de ${person.name}`}
          isPending={remove.isPending}
          disabled={save.isPending}
          onClick={() => remove.mutate(person.id)}
        >
          Retirer
        </LoadingButton>
      </PersonRow>
      {error && (
        <li>
          <RefusalAlert error={error} />
        </li>
      )}
    </>
  )
}
