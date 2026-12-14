import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { LoadingButton } from '@/components/LoadingButton'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface IconActionProps
  extends Omit<ComponentProps<typeof LoadingButton>, 'children' | 'isPending'> {
  icon: LucideIcon
  // Shown next to the pointer.
  label: string
  // Name of the line, for the screen readers.
  target: string
  isPending?: boolean
  // The last try failed: it can be done again.
  hasFailed?: boolean
}

/** Action on a line of a table, with its name in a tooltip. */
export function IconAction({
  icon: Icon,
  label,
  target,
  isPending = false,
  hasFailed = false,
  ...props
}: IconActionProps) {
  return (
    <>
      {hasFailed && !isPending && (
        <span role="alert" className="self-center text-red-700 text-xs">
          Échec, réessayez
        </span>
      )}
      <Tooltip>
        <TooltipTrigger
          asChild
          // Closed by the mouse, a dialog gives the focus back: no tooltip then.
          onFocus={(event) => {
            if (!event.currentTarget.matches(':focus-visible')) {
              event.preventDefault()
            }
          }}
        >
          <LoadingButton
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`${label} : ${target}`}
            isPending={isPending}
            {...props}
          >
            <Icon aria-hidden />
          </LoadingButton>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </>
  )
}
