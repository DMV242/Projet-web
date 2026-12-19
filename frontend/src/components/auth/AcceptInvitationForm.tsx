import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useInvitationsAccept } from '@/api/generated'
import type { InvitationsLookup200 } from '@/api/generated/schemas'
import { PasswordStrength } from '@/components/auth/PasswordStrength'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { InitialsTile } from '@/components/layout/InitialsTile'
import { RequestAlert } from '@/components/RequestAlert'
import { hasFieldErrors, showFieldErrors } from '@/lib/formErrors'
import { paths } from '@/paths'
import {
  type AcceptInvitationValues,
  acceptInvitationSchema,
} from '@/schemas/auth'
import { useSession } from '@/session/useSession'

interface AcceptInvitationFormProps {
  token: string
  invitation: InvitationsLookup200
  // Cancelled or replaced since the page was opened.
  onInvalid: () => void
}

export function AcceptInvitationForm({
  token,
  invitation,
  onInvalid,
}: AcceptInvitationFormProps) {
  const navigate = useNavigate()
  const session = useSession()
  const { mutate, error, isPending } = useInvitationsAccept()
  const { control, formState, handleSubmit, register, setError } =
    useForm<AcceptInvitationValues>({
      mode: 'onTouched',
      resolver: zodResolver(acceptInvitationSchema),
      defaultValues: { name: '', password: '', password_confirmation: '' },
    })
  const { errors } = formState
  // The address got an account since the invitation.
  const addressError =
    error && hasFieldErrors(error) ? error.fieldErrors.email?.[0] : undefined
  const password = useWatch({ control, name: 'password' })

  const submit = (values: AcceptInvitationValues) =>
    mutate(
      { data: { ...values, token } },
      {
        onSuccess: () => {
          // Someone else may be connected on this browser.
          session.close()
          navigate(paths.login, {
            replace: true,
            state: { notice: 'account_created' },
          })
        },
        onError: (refusal) => {
          showFieldErrors(refusal, setError)

          if (hasFieldErrors(refusal) && refusal.fieldErrors.token) {
            onInvalid()
          }
        },
      },
    )

  return (
    <>
      <div className="flex items-center gap-3 rounded-xl border bg-zinc-50 p-3">
        <InitialsTile
          name={invitation.organization_name}
          className="size-10 rounded-[10px] text-base"
        />
        <p className="min-w-0 text-sm leading-[1.4]">
          <span className="text-muted-foreground">
            {`${invitation.inviter_name} vous invite à rejoindre`}
          </span>
          <br />
          <strong>{invitation.organization_name}</strong>
        </p>
      </div>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-4"
      >
        <RequestAlert error={error} />
        <FormField
          label="Adresse e-mail"
          type="email"
          autoComplete="username"
          value={invitation.email}
          disabled
          error={addressError}
        />
        <FormField
          label="Votre nom"
          type="text"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <FormField
          label="Mot de passe"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        >
          <PasswordStrength password={password} />
        </FormField>
        <FormField
          label="Confirmer le mot de passe"
          type="password"
          autoComplete="new-password"
          error={errors.password_confirmation?.message}
          {...register('password_confirmation')}
        />
        <LoadingButton
          type="submit"
          size="lg"
          className="w-full"
          isPending={isPending}
        >
          Rejoindre l’entreprise
        </LoadingButton>
      </form>
    </>
  )
}
