import { map } from 'lodash-es'
import { type ComponentProps, useId } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

interface FormSelectProps extends ComponentProps<typeof NativeSelect> {
  label: string
  options: { value: string; label: string }[]
}

export function FormSelect({ label, options, ...props }: FormSelectProps) {
  const id = useId()

  return (
    <Field className="gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect id={id} {...props}>
        {map(options, (option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  )
}
