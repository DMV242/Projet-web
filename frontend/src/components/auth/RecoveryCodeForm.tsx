import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { TwoFactorAlert } from '@/components/auth/TwoFactorAlert'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import {
  type RecoveryCodeValues,
  recoveryCodeSchema,
} from '@/schemas/twoFactor'

interface RecoveryCodeFormProps {
  error: Error | null
  isPending: boolean
  onSubmit: (values: RecoveryCodeValues) => void
}

export function RecoveryCodeForm({
  error,
  isPending,
  onSubmit,
}: RecoveryCodeFormProps) {
  const { formState, handleSubmit, register } = useForm<RecoveryCodeValues>({
    resolver: zodResolver(recoveryCodeSchema),
    defaultValues: { recovery_code: '' },
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <TwoFactorAlert error={error} />
      <FormField
        label="Code de secours"
        type="text"
        autoComplete="off"
        autoFocus
        spellCheck={false}
        className="font-mono tracking-[0.12em]"
        invalid={Boolean(error)}
        error={formState.errors.recovery_code?.message}
        {...register('recovery_code')}
      />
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
