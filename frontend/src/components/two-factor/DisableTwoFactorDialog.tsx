import { useTwoFactorDisable } from '@/api/generated'
import { PasswordForm } from '@/components/two-factor/PasswordForm'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useRefreshCurrentUser } from '@/session/useRefreshCurrentUser'

interface DisableTwoFactorDialogProps {
  disabled: boolean
}

export function DisableTwoFactorDialog({
  disabled,
}: DisableTwoFactorDialogProps) {
  const refreshCurrentUser = useRefreshCurrentUser()
  const { mutate, error, isPending, reset } = useTwoFactorDisable({
    mutation: { onSuccess: refreshCurrentUser },
  })

  return (
    <Dialog onOpenChange={reset}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          Désactiver
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Désactiver la double authentification</DialogTitle>
          <DialogDescription>
            Votre mot de passe suffira pour vous connecter. Vos codes de secours
            ne marcheront plus.
          </DialogDescription>
        </DialogHeader>
        <PasswordForm
          submitLabel="Désactiver"
          error={error}
          isPending={isPending}
          onSubmit={(data) => mutate({ data })}
        />
      </DialogContent>
    </Dialog>
  )
}
