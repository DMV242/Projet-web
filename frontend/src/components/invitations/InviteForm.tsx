import { zodResolver } from '@hookform/resolvers/zod'
import { some } from 'lodash-es'
import { Check, Send } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { useInvitationsIndex, useInvitationsStore } from '@/api/generated'
import { FormAlert } from '@/components/FormAlert'
import { FormField } from '@/components/FormField'
import { FormSelect } from '@/components/FormSelect'
import { useRefreshInvitations } from '@/components/invitations/useRefreshInvitations'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { showFieldErrors } from '@/lib/formErrors'
import { roleOptions } from '@/lib/roleOptions'
import { type InvitationValues, invitationSchema } from '@/schemas/invitation'
import { useCurrentUser } from '@/session/useCurrentUser'

export function InviteForm() {
  const user = useCurrentUser()
  const refreshInvitations = useRefreshInvitations()
  const { mutate, data, error, isPending } = useInvitationsStore({
    mutation: { onSuccess: refreshInvitations },
  })
  const { data: invitations } = useInvitationsIndex()
  // The message leaves with its invitation, once cancelled or sent again.
  const isStillPending = some(invitations, { id: data?.id })
  const { control, formState, handleSubmit, register, reset, setError } =
    useForm<InvitationValues>({
      resolver: zodResolver(invitationSchema),
      defaultValues: { email: '', role: 'member' },
    })

  const submit = (values: InvitationValues) =>
    mutate(
      { data: values },
      {
        onSuccess: () => reset(),
        onError: (refusal) => showFieldErrors(refusal, setError),
      },
    )

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-3 border-zinc-100 border-b pt-1 pb-4"
    >
      <div className="flex flex-col items-start gap-2.5 sm:flex-row">
        <div className="w-full flex-1">
          <FormField
            label="E-mail du collègue"
            type="email"
            autoComplete="off"
            error={formState.errors.email?.message}
            {...register('email')}
          />
        </div>
        {/* Only an admin can invite another admin. */}
        {user.role === 'org_admin' && (
          <div className="w-full sm:w-[200px]">
            <Controller
              control={control}
              name="role"
              render={({ field: { value, onChange } }) => (
                <FormSelect
                  label="Rôle"
                  options={roleOptions}
                  value={value}
                  onChange={onChange}
                />
              )}
            />
          </div>
        )}
        <LoadingButton
          type="submit"
          isPending={isPending}
          className="sm:mt-[26px]"
        >
          <span className="flex items-center gap-2">
            <Send aria-hidden />
            Envoyer l’invitation
          </span>
        </LoadingButton>
      </div>
      <RequestAlert error={error} />
      {data && isStillPending && !formState.isDirty && (
        <FormAlert variant="success" icon={Check} title="Invitation envoyée.">
          {`${data.email} a 7 jours pour l’accepter.`}
        </FormAlert>
      )}
    </form>
  )
}
