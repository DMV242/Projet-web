import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useOrganizationUpdate } from '@/api/generated'
import type { OrganizationResource } from '@/api/generated/schemas'
import { FormAlert } from '@/components/FormAlert'
import { FormField } from '@/components/FormField'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { MissingTwoFactorNote } from '@/components/settings/MissingTwoFactorNote'
import { SettingsSection } from '@/components/settings/SettingsSection'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { showFieldErrors } from '@/lib/formErrors'
import { type SettingsValues, settingsSchema } from '@/schemas/organization'
import { useRefreshCurrentUser } from '@/session/useRefreshCurrentUser'

interface SettingsFormProps {
  organization: OrganizationResource
}

export function SettingsForm({ organization }: SettingsFormProps) {
  const switchId = useId()
  const helpId = useId()
  const refreshCurrentUser = useRefreshCurrentUser()
  const { mutate, error, isPending, isSuccess } = useOrganizationUpdate({
    // The menu shows the name, and the admin may have to set up a second factor now.
    mutation: { onSuccess: refreshCurrentUser },
  })
  const { control, formState, handleSubmit, register, reset, setError } =
    useForm<SettingsValues>({
      resolver: zodResolver(settingsSchema),
      defaultValues: {
        name: organization.name,
        require_two_factor: organization.require_two_factor,
      },
    })
  const { errors, isDirty } = formState

  const submit = (values: SettingsValues) =>
    mutate(
      { data: values },
      {
        onSuccess: () => reset(values),
        onError: (refusal) => showFieldErrors(refusal, setError),
      },
    )

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex max-w-[720px] flex-col gap-4"
    >
      <SettingsSection title="Identité">
        <FormField
          label="Nom de l’entreprise"
          type="text"
          autoComplete="organization"
          error={errors.name?.message}
          {...register('name')}
        />
        <p className="text-[13px] text-muted-foreground">
          Ce nom apparaît dans le menu, les invitations et les factures.
        </p>
      </SettingsSection>
      <SettingsSection title="Sécurité">
        <div className="flex items-start justify-between gap-4 rounded-[10px] border border-zinc-100 bg-zinc-50 p-3.5">
          <div>
            <Label htmlFor={switchId}>
              Double authentification obligatoire pour tous
            </Label>
            <p
              id={helpId}
              className="mt-1 text-[13px] text-muted-foreground leading-normal"
            >
              Dès l’enregistrement, les membres sans double authentification
              devront la configurer avant d’accéder à Nexora. Vous aussi.
            </p>
          </div>
          <Controller
            control={control}
            name="require_two_factor"
            render={({ field: { value, onChange, ...field } }) => (
              <Switch
                id={switchId}
                aria-describedby={helpId}
                checked={value}
                onCheckedChange={onChange}
                {...field}
              />
            )}
          />
        </div>
        <MissingTwoFactorNote />
      </SettingsSection>
      <RequestAlert error={error} />
      {isSuccess && !isDirty && (
        <FormAlert
          variant="success"
          icon={Check}
          title="Paramètres enregistrés."
        >
          Ils s’appliquent à toute l’entreprise.
        </FormAlert>
      )}
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          type="button"
          disabled={!isDirty || isPending}
          onClick={() => reset()}
        >
          Annuler
        </Button>
        <LoadingButton type="submit" isPending={isPending} disabled={!isDirty}>
          Enregistrer
        </LoadingButton>
      </div>
    </form>
  )
}
