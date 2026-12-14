import { RefreshCw } from 'lucide-react'
import { useTwoFactorRecoveryCodes } from '@/api/generated'
import { PasswordForm } from '@/components/two-factor/PasswordForm'
import { RecoveryCodes } from '@/components/two-factor/RecoveryCodes'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function RegenerateCodesDialog() {
  const { mutate, data, error, isPending, reset } = useTwoFactorRecoveryCodes()

  return (
    <Dialog onOpenChange={reset}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <RefreshCw aria-hidden />
          Régénérer les codes de secours
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {data ? 'Gardez vos codes de secours' : 'Nouveaux codes de secours'}
          </DialogTitle>
          <DialogDescription>
            {data
              ? 'Chaque code ne sert qu’une fois. Ils ne seront plus affichés.'
              : 'Les anciens codes ne marcheront plus.'}
          </DialogDescription>
        </DialogHeader>
        {data ? (
          <>
            <RecoveryCodes codes={data.recovery_codes} />
            <DialogClose asChild>
              <Button className="self-end justify-self-end">Terminer</Button>
            </DialogClose>
          </>
        ) : (
          <PasswordForm
            submitLabel="Régénérer"
            error={error}
            isPending={isPending}
            onSubmit={(values) => mutate({ data: values })}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
