import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { AccountCard } from '@/components/account/AccountCard'
import { ProfileNotice } from '@/components/account/ProfileNotice'
import { useSaveProfile } from '@/components/account/useSaveProfile'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { showFieldErrors } from '@/lib/formErrors'
import { getInitials } from '@/lib/initials'
import { roleLabels } from '@/navigation'
import { getProfileSchema, type ProfileValues } from '@/schemas/profile'
import { useCurrentUser } from '@/session/useCurrentUser'

export function ProfileForm() {
  const user = useCurrentUser()
  const { mutate, data, error, isPending } = useSaveProfile()
  const { control, formState, handleSubmit, register, reset, setError } =
    useForm<ProfileValues>({
      resolver: zodResolver(getProfileSchema(user.email)),
      defaultValues: {
        name: user.name,
        email: user.email,
        current_password: '',
      },
    })
  const { errors } = formState
  const email = useWatch({ control, name: 'email' })

  const submit = (values: ProfileValues) =>
    mutate(values, {
      // The address shown stays the current one until the link is opened.
      onSuccess: () =>
        reset({ name: values.name, email: user.email, current_password: '' }),
      onError: (refusal) => showFieldErrors(refusal, setError),
    })

  return (
    <AccountCard
      title="Informations"
      description="Visible par les admins de votre entreprise"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-linear-135 from-orange-300 to-brand font-semibold text-lg text-white"
        >
          {getInitials(user.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-[13px] text-muted-foreground">
            {user.organization
              ? `${roleLabels[user.role]} · ${user.organization.name}`
              : roleLabels[user.role]}
          </p>
        </div>
      </div>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-3.5"
      >
        <FormField
          label="Nom complet"
          type="text"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <FormField
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        {email !== user.email && (
          <FormField
            label="Votre mot de passe"
            type="password"
            autoComplete="current-password"
            error={errors.current_password?.message}
            {...register('current_password')}
          />
        )}
        <p className="text-[13px] text-muted-foreground">
          Changer d’e-mail envoie un lien de confirmation à la nouvelle adresse.
        </p>
        <RequestAlert error={error} />
        {!formState.isDirty && <ProfileNotice saved={data} />}
        <LoadingButton
          type="submit"
          className="self-start"
          isPending={isPending}
        >
          Enregistrer
        </LoadingButton>
      </form>
    </AccountCard>
  )
}
