import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useRegister } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PasswordStrength } from '@/components/auth/PasswordStrength'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { TextLink } from '@/components/TextLink'
import { showFieldErrors } from '@/lib/formErrors'
import { paths } from '@/paths'
import { type RegisterValues, registerSchema } from '@/schemas/auth'

export function RegisterPage() {
  const navigate = useNavigate()
  const { mutate, error, isPending } = useRegister()
  const { control, formState, handleSubmit, register, setError } =
    useForm<RegisterValues>({
      mode: 'onTouched',
      resolver: zodResolver(registerSchema),
      defaultValues: {
        organization_name: '',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
      },
    })
  const { errors } = formState
  const password = useWatch({ control, name: 'password' })

  const submit = (data: RegisterValues) =>
    mutate(
      { data },
      {
        onSuccess: ({ email }) =>
          navigate(paths.emailSent, { state: { email } }),
        onError: (refusal) => showFieldErrors(refusal, setError),
      },
    )

  return (
    <AuthLayout
      title="Créer votre espace"
      description="Vous serez l’administrateur et pourrez inviter vos collègues."
    >
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-4"
      >
        <RequestAlert error={error} />
        <FormField
          label="Nom de l’entreprise"
          type="text"
          autoComplete="organization"
          error={errors.organization_name?.message}
          {...register('organization_name')}
        />
        <div className="grid items-start gap-x-3 gap-y-4 sm:grid-cols-2">
          <FormField
            label="Votre nom"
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
        </div>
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
          Créer mon compte
        </LoadingButton>
      </form>
      <p className="text-center text-muted-foreground text-sm">
        Déjà un compte ? <TextLink to={paths.login}>Se connecter</TextLink>
      </p>
    </AuthLayout>
  )
}
