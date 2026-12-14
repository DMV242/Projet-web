import { type ComponentProps, type ReactNode, useId } from 'react'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

interface FormFieldProps extends ComponentProps<typeof Input> {
  label: string
  error?: string
  // Shown on the right of the label, like "Mot de passe oublié ?".
  labelAction?: ReactNode
  // Marks the input as wrong without a message of its own.
  invalid?: boolean
  // Shown between the input and its error.
  children?: ReactNode
}

export function FormField({
  label,
  error,
  labelAction,
  invalid = false,
  children,
  ...inputProps
}: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <Field className="gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAction}
      </div>
      <Input
        id={id}
        aria-invalid={invalid || Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {children}
      <FieldError id={errorId} className="text-[13px] text-red-700">
        {error}
      </FieldError>
    </Field>
  )
}
