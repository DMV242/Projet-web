import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useTwoFactorConfirm } from '@/api/generated'
import { LoadingButton } from '@/components/LoadingButton'
import { OtpInput } from '@/components/OtpInput'
import { RequestAlert } from '@/components/RequestAlert'
import { SetupStep } from '@/components/two-factor/SetupStep'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { showFieldErrors } from '@/lib/formErrors'
import {
  type TwoFactorCodeValues,
  twoFactorCodeSchema,
} from '@/schemas/twoFactor'

interface ConfirmStepProps {
  onBack: () => void
  onConfirmed: (recoveryCodes: string[]) => void
}

export function ConfirmStep({ onBack, onConfirmed }: ConfirmStepProps) {
  const { mutate, error, isPending } = useTwoFactorConfirm()
  const { control, formState, handleSubmit, resetField, setError, setFocus } =
    useForm<TwoFactorCodeValues>({
      resolver: zodResolver(twoFactorCodeSchema),
      defaultValues: { code: '' },
    })
  const message = formState.errors.code?.message

  const submit = (data: TwoFactorCodeValues) =>
    mutate(
      { data },
      {
        onSuccess: ({ recovery_codes }) => onConfirmed(recovery_codes),
        onError: (refusal) => {
          // Empty again: the next code can be typed or pasted at once.
          resetField('code')
          setFocus('code')
          showFieldErrors(refusal, setError)
        },
      },
    )

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-4"
    >
      <SetupStep
        title="Entrez le premier code"
        description="Saisissez le code à 6 chiffres affiché par l’application pour confirmer que tout fonctionne."
        actions={
          <>
            <Button type="button" variant="outline" onClick={onBack}>
              Retour
            </Button>
            <LoadingButton type="submit" isPending={isPending}>
              Continuer
            </LoadingButton>
          </>
        }
      >
        <RequestAlert error={error} />
        <div className="max-w-[340px]">
          <Controller
            control={control}
            name="code"
            render={({ field }) => (
              <OtpInput invalid={Boolean(message)} {...field} />
            )}
          />
        </div>
        <FieldError className="text-[13px] text-red-700">{message}</FieldError>
      </SetupStep>
    </form>
  )
}
