import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import type { DocumentResource } from '@/api/mocks/document'
import { useSaveDocumentDetails } from '@/api/mocks/useSaveDocumentDetails'
import { FormAlert } from '@/components/FormAlert'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { showFieldErrors } from '@/lib/formErrors'
import {
  type DocumentDetailsValues,
  documentDetailsSchema,
} from '@/schemas/documentDetails'

interface DocumentDetailsFormProps {
  document: DocumentResource
}

export function DocumentDetailsForm({
  document: { id, title, description },
}: DocumentDetailsFormProps) {
  const descriptionId = useId()
  const { mutate, error, isPending, isSuccess } = useSaveDocumentDetails(id)
  const { formState, handleSubmit, register, reset, setError } =
    useForm<DocumentDetailsValues>({
      resolver: zodResolver(documentDetailsSchema),
      defaultValues: { title, description: description ?? '' },
    })
  const { errors, isDirty } = formState

  const submit = (values: DocumentDetailsValues) =>
    mutate(values, {
      onSuccess: () => reset(values),
      onError: (refusal) => showFieldErrors(refusal, setError),
    })

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-3.5"
    >
      <FormField
        label="Titre"
        type="text"
        autoComplete="off"
        error={errors.title?.message}
        {...register('title')}
      />
      <Field className="gap-1.5">
        <FieldLabel htmlFor={descriptionId}>
          Description
          <span className="font-normal text-muted-foreground">
            (facultative)
          </span>
        </FieldLabel>
        <Textarea
          id={descriptionId}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={`${descriptionId}-error`}
          className="min-h-24 bg-card px-3 shadow-xs"
          {...register('description')}
        />
        <FieldError
          id={`${descriptionId}-error`}
          className="text-[13px] text-red-700"
        >
          {errors.description?.message}
        </FieldError>
      </Field>
      <RequestAlert error={error} />
      {isSuccess && !isDirty && (
        <FormAlert variant="success" icon={Check} title="Document enregistré.">
          Le titre est à jour dans les listes.
        </FormAlert>
      )}
      <LoadingButton
        type="submit"
        className="self-start"
        isPending={isPending}
        disabled={!isDirty}
      >
        Enregistrer
      </LoadingButton>
    </form>
  )
}
