import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

interface LoadingButtonProps
  extends Omit<ComponentProps<typeof Button>, 'asChild'> {
  isPending: boolean
}

/** Button of every action that waits for the API. */
export function LoadingButton({
  isPending,
  disabled,
  className,
  children,
  ...props
}: LoadingButtonProps) {
  return (
    <>
      <Button
        disabled={isPending || disabled}
        aria-busy={isPending}
        className={cn(
          'relative',
          isPending && 'disabled:opacity-80',
          className,
        )}
        {...props}
      >
        {/* Still there under the spinner: the button keeps its width and its name. */}
        <span className={cn(isPending && 'opacity-0')}>{children}</span>
        {isPending && <Spinner className="absolute" />}
      </Button>
      <span role="status" className="sr-only">
        {isPending && 'Chargement…'}
      </span>
    </>
  )
}
