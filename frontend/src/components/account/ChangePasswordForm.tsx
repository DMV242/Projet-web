import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useMePassword } from '@/api/generated'
import { AccountCard } from '@/components/account/AccountCard'
import { FormAlert } from '@/components/FormAlert'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { showFieldErrors } from '@/lib/formErrors'
import {
  type ChangePasswordValues,
  changePasswordSchema,
  PASSWORD_MIN_LENGTH,
} from '@/schemas/password'

export function ChangePasswordForm() {
  const { mutate, error, isPending, isSuccess } = useMePassword()
  const { formState, handleSubmit, register, reset, setError } =
    useForm<ChangePasswordValues>({
      resolver: zodResolver(changePasswordSchema),
      defaultValues: {
        current_password: '',
        password: '',
        password_confirmation: '',
      },
    })
  const { errors } = formState

  const submit = (data: ChangePasswordValues) =>
    mutate(
      { data },
      {
        onSuccess: () => reset(),
        onError: (refusal) => showFieldErrors(refusal, setError),
      },
    )

  return (
    <AccountCard
      title="Mot de passe"
      description={`${PASSWORD_MIN_LENGTH} caractères minimum`}
    >
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-3.5"
      >
        <FormField
          label="Mot de passe actuel"
          type="password"
          autoComplete="current-password"
          error={errors.current_password?.message}
          {...register('current_password')}
        />
        <FormField
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <FormField
          label="Confirmation"
          type="password"
          autoComplete="new-password"
          error={errors.password_confirmation?.message}
          {...register('password_confirmation')}
        />
        <RequestAlert error={error} />
        {isSuccess && !formState.isDirty && (
          <FormAlert
            variant="success"
            icon={Check}
            title="Mot de passe modifié."
          >
            Vos autres sessions ont été déconnectées.
          </FormAlert>
        )}
        <LoadingButton
          type="submit"
          className="self-start"
          isPending={isPending}
        >
          Changer le mot de passe
        </LoadingButton>
      </form>
    </AccountCard>
  )
}
