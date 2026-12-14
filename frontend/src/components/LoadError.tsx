import { UnavailableAlert } from '@/components/UnavailableAlert'
import { Button } from '@/components/ui/button'

interface LoadErrorProps {
  onRetry: () => void
}

/** Takes the place of a content that could not be read. */
export function LoadError({ onRetry }: LoadErrorProps) {
  return (
    <div className="flex max-w-md flex-col items-start gap-3">
      <UnavailableAlert />
      <Button variant="outline" onClick={onRetry}>
        Réessayer
      </Button>
    </div>
  )
}
