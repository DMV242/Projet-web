import { zodResolver } from '@hookform/resolvers/zod'
import { type ReactNode, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { SetupStep } from '@/components/two-factor/SetupStep'
import { showFieldErrors } from '@/lib/formErrors'
import { currentPasswordSchema } from '@/schemas/password'

const schema = z.object({ current_password: currentPasswordSchema })

type PasswordValues = z.infer<typeof schema>

interface PasswordStepProps {
  cancel: ReactNode
  error: Error | null
  isPending: boolean
  onSubmit: (values: PasswordValues) => void
}

export function PasswordStep({
  cancel,
  error,
  isPending,
  onSubmit,
}: PasswordStepProps) {
  const { formState, handleSubmit, register, setError } =
    useForm<PasswordValues>({
      resolver: zodResolver(schema),
      defaultValues: { current_password: '' },
    })

  useEffect(() => {
    if (error) {
      showFieldErrors(error, setError)
    }
  }, [error, setError])

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <SetupStep
        title="Confirmez votre mot de passe"
        description="Il protège votre compte si quelqu’un d’autre utilise votre session."
        actions={
          <>
            {cancel}
            <LoadingButton type="submit" isPending={isPending}>
              Continuer
            </LoadingButton>
          </>
        }
      >
        <RequestAlert error={error} />
        <div className="max-w-[340px]">
          <FormField
            label="Votre mot de passe"
            type="password"
            autoComplete="current-password"
            error={formState.errors.current_password?.message}
            {...register('current_password')}
          />
        </div>
      </SetupStep>
    </form>
  )
}
