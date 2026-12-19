import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { TwoFactorAlert } from '@/components/auth/TwoFactorAlert'
import { LoadingButton } from '@/components/LoadingButton'
import { OtpInput } from '@/components/OtpInput'
import { FieldError } from '@/components/ui/field'
import {
  type TwoFactorCodeValues,
  twoFactorCodeSchema,
} from '@/schemas/twoFactor'

interface TwoFactorCodeFormProps {
  error: Error | null
  isPending: boolean
  onSubmit: (values: TwoFactorCodeValues) => void
}

export function TwoFactorCodeForm({
  error,
  isPending,
  onSubmit,
}: TwoFactorCodeFormProps) {
  const { control, formState, handleSubmit, resetField, setFocus } =
    useForm<TwoFactorCodeValues>({
      resolver: zodResolver(twoFactorCodeSchema),
      defaultValues: { code: '' },
    })
  const message = formState.errors.code?.message

  // Empty again after a refusal: the next code can be typed or pasted at once.
  useEffect(() => {
    if (error) {
      resetField('code')
      setFocus('code')
    }
  }, [error, resetField, setFocus])

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <TwoFactorAlert error={error} />
      <Controller
        control={control}
        name="code"
        render={({ field }) => (
          <OtpInput invalid={Boolean(error ?? message)} {...field} />
        )}
      />
      <FieldError className="text-[13px] text-red-700">{message}</FieldError>
      <LoadingButton
        type="submit"
        size="lg"
        className="w-full"
        isPending={isPending}
      >
        Vérifier
      </LoadingButton>
    </form>
  )
}
