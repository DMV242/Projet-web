import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { usePasswordReset } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { PasswordRule } from '@/components/auth/PasswordRule'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { hasFieldErrors, showFieldErrors } from '@/lib/formErrors'
import { getLinkValue } from '@/lib/linkValues'
import { ExpiredResetLinkPage } from '@/pages/auth/password/ExpiredResetLinkPage'
import { paths } from '@/paths'
import { type ResetPasswordValues, resetPasswordSchema } from '@/schemas/auth'

/** Opened by the link of the email. */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { hash } = useLocation()
  const token = getLinkValue(hash, 'token')
  const email = getLinkValue(hash, 'email')
  const { mutate, error, isPending } = usePasswordReset()
  const { control, formState, handleSubmit, register, setError } =
    useForm<ResetPasswordValues>({
      mode: 'onTouched',
      resolver: zodResolver(resetPasswordSchema),
      defaultValues: { password: '', password_confirmation: '' },
    })
  const password = useWatch({ control, name: 'password' })

  if (!token || !email) {
    return <Navigate to={paths.forgotPassword} replace />
  }

  if (error && hasFieldErrors(error) && error.fieldErrors.token) {
    return <ExpiredResetLinkPage />
  }

  const submit = (values: ResetPasswordValues) =>
    mutate(
      { data: { ...values, token, email } },
      {
        onSuccess: () =>
          navigate(paths.login, {
            replace: true,
            state: { notice: 'password_changed' },
          }),
        onError: (refusal) => showFieldErrors(refusal, setError),
      },
    )

  return (
    <AuthLayout
      title="Nouveau mot de passe"
      description="Choisissez un mot de passe que vous n’utilisez pas ailleurs."
    >
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-4"
      >
        <RequestAlert error={error} />
        {/* The rule below already says what is missing. */}
        <FormField
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          invalid={Boolean(formState.errors.password)}
          {...register('password')}
        >
          <PasswordRule password={password} />
        </FormField>
        <FormField
          label="Confirmation"
          type="password"
          autoComplete="new-password"
          error={formState.errors.password_confirmation?.message}
          {...register('password_confirmation')}
        />
        <LoadingButton
          type="submit"
          size="lg"
          className="w-full"
          isPending={isPending}
        >
          Enregistrer
        </LoadingButton>
      </form>
    </AuthLayout>
  )
}
