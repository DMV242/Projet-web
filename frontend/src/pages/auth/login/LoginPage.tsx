import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { ApiError } from '@/api/error'
import { useLogin } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { LoginAlert } from '@/components/auth/LoginAlert'
import { LoginNotice } from '@/components/auth/LoginNotice'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { TextLink } from '@/components/TextLink'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { getLoginFailure } from '@/pages/auth/login/loginFailure'
import { paths } from '@/paths'
import { type LoginValues, loginSchema } from '@/schemas/auth'
import { getReturnTo } from '@/session/returnTo'
import { useSession } from '@/session/useSession'

const ONE_SECOND_MS = 1000

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const session = useSession()
  const { mutate, error, isPending, reset } = useLogin()
  const { control, formState, handleSubmit, register } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })
  const failure = error ? getLoginFailure(error) : undefined
  const waitSeconds =
    failure?.reason === 'too_many_attempts' ? failure.retryInSeconds : undefined

  // The button works again once the API accepts new attempts.
  useEffect(() => {
    if (waitSeconds === undefined) {
      return
    }
    const timer = setTimeout(reset, waitSeconds * ONE_SECOND_MS)
    return () => clearTimeout(timer)
  }, [waitSeconds, reset])

  const submit = ({ remember, ...data }: LoginValues) =>
    mutate(
      { data },
      {
        onSuccess: (login) => {
          if ('two_factor_challenge' in login) {
            navigate(paths.twoFactor, {
              state: {
                challenge: login.two_factor_challenge,
                remember,
                returnTo: getReturnTo(location.state),
              },
            })
            return
          }
          session.open(login, remember)
          navigate(getReturnTo(location.state), { replace: true })
        },
        onError: (refusal) => {
          if (
            refusal instanceof ApiError &&
            refusal.code === 'email_unverified'
          ) {
            navigate(paths.emailSent, { state: { email: data.email } })
          }
        },
      },
    )

  return (
    <AuthLayout
      title="Connexion"
      description="Content de vous revoir. Entrez vos identifiants."
    >
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-4"
      >
        {failure ? (
          <LoginAlert failure={failure} />
        ) : (
          <LoginNotice state={location.state} />
        )}
        <FormField
          label="Adresse e-mail"
          type="email"
          autoComplete="username"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <FormField
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          invalid={failure?.reason === 'invalid_credentials'}
          labelAction={
            <TextLink to={paths.forgotPassword} className="text-[13px]">
              Mot de passe oublié ?
            </TextLink>
          }
          {...register('password')}
        />
        <Controller
          control={control}
          name="remember"
          render={({ field: { value, onChange, ...field } }) => (
            <Label className="font-normal">
              <Checkbox checked={value} onCheckedChange={onChange} {...field} />
              Rester connecté
            </Label>
          )}
        />
        <LoadingButton
          type="submit"
          size="lg"
          className="w-full"
          isPending={isPending}
          disabled={waitSeconds !== undefined}
        >
          Se connecter
        </LoadingButton>
      </form>
      <p className="text-center text-muted-foreground text-sm">
        Pas encore de compte ?{' '}
        <TextLink to={paths.register}>Créer un espace entreprise</TextLink>
      </p>
    </AuthLayout>
  )
}
