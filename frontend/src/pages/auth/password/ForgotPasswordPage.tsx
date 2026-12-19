import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { usePasswordForgot } from '@/api/generated'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { BackToLogin } from '@/components/auth/BackToLogin'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { showFieldErrors } from '@/lib/formErrors'
import { ForgotPasswordSentPage } from '@/pages/auth/password/ForgotPasswordSentPage'
import { type ForgotPasswordValues, forgotPasswordSchema } from '@/schemas/auth'

export function ForgotPasswordPage() {
  const { mutate, error, isPending, isSuccess } = usePasswordForgot()
  const { formState, handleSubmit, register, setError } =
    useForm<ForgotPasswordValues>({
      resolver: zodResolver(forgotPasswordSchema),
      defaultValues: { email: '' },
    })

  if (isSuccess) {
    return <ForgotPasswordSentPage />
  }

  const submit = (data: ForgotPasswordValues) =>
    mutate(
      { data },
      { onError: (refusal) => showFieldErrors(refusal, setError) },
    )

  return (
    <AuthLayout
      title="Mot de passe oublié"
      description="Indiquez votre e-mail, nous vous enverrons un lien pour en choisir un nouveau."
    >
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
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <LoadingButton
          type="submit"
          size="lg"
          className="w-full"
          isPending={isPending}
        >
          Envoyer le lien
        </LoadingButton>
      </form>
      <BackToLogin />
    </AuthLayout>
  )
}
