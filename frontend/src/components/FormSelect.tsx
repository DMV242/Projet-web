import { cn } from 'cn'
import { map } from 'lodash-es'
import { useId } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface FormSelectProps {
  label: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  // Hidden when the line already says what it is.
  isLabelHidden?: boolean
}

export function FormSelect({
  label,
  options,
  value,
  onChange,
  disabled,
  placeholder,
  isLabelHidden = false,
}: FormSelectProps) {
  const id = useId()

  return (
    <Field className="gap-1.5">
      <FieldLabel htmlFor={id} className={cn(isLabelHidden && 'sr-only')}>
        {label}
      </FieldLabel>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            {map(options, (option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
