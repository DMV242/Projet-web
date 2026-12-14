import type { ComponentProps, ReactNode } from 'react'
import { LoadingButton } from '@/components/LoadingButton'
import { RefusalAlert } from '@/components/RefusalAlert'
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

interface ConfirmDialogProps {
  // The button that opens the dialog.
  trigger: ReactNode
  title: string
  description: string
  confirmLabel: string
  variant?: ComponentProps<typeof Button>['variant']
  error: Error | null
  isPending: boolean
  onConfirm: () => void
  // The next opening starts without the previous error.
  onReset: () => void
}

/** Asks for a yes before an action that cannot be undone. */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  variant,
  error,
  isPending,
  onConfirm,
  onReset,
}: ConfirmDialogProps) {
  return (
    <Dialog onOpenChange={onReset}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <RefusalAlert error={error} />
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="outline">Annuler</Button>
          </DialogClose>
          <LoadingButton
            variant={variant}
            isPending={isPending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  )
}
