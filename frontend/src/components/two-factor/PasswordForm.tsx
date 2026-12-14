import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { Button } from '@/components/ui/button'
import { DialogClose } from '@/components/ui/dialog'
import { showFieldErrors } from '@/lib/formErrors'
import { currentPasswordSchema } from '@/schemas/password'

const schema = z.object({ current_password: currentPasswordSchema })

type PasswordValues = z.infer<typeof schema>

interface PasswordFormProps {
  submitLabel: string
  error: Error | null
  isPending: boolean
  onSubmit: (values: PasswordValues) => void
}

/** Asks for the password inside a dialog, before a sensitive action. */
export function PasswordForm({
  submitLabel,
  error,
  isPending,
  onSubmit,
}: PasswordFormProps) {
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
      className="flex flex-col gap-3.5"
    >
      <RequestAlert error={error} />
      <FormField
        label="Votre mot de passe"
        type="password"
        autoComplete="current-password"
        error={formState.errors.current_password?.message}
        {...register('current_password')}
      />
      <div className="flex justify-end gap-2">
        <DialogClose asChild>
          <Button variant="outline">Annuler</Button>
        </DialogClose>
        <LoadingButton type="submit" isPending={isPending}>
          {submitLabel}
        </LoadingButton>
      </div>
    </form>
  )
}
