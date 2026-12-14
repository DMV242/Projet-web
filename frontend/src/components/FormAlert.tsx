import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface FormAlertProps {
  variant: ComponentProps<typeof Alert>['variant']
  icon: LucideIcon
  title: string
  children: string
}

export function FormAlert({
  variant,
  icon: Icon,
  title,
  children,
}: FormAlertProps) {
  return (
    <Alert variant={variant}>
      <Icon aria-hidden />
      <AlertDescription className="leading-[1.45]">
        <strong>{title}</strong> {children}
      </AlertDescription>
    </Alert>
  )
}
