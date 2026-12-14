import { map } from 'lodash-es'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// The component refuses an empty value.
const ALL = 'all'

interface FilterSelectProps {
  label: string
  // Choice that removes the filter.
  all: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}

/** Filter above a table. The empty value means no filter. */
export function FilterSelect({
  label,
  all,
  options,
  value,
  onChange,
}: FilterSelectProps) {
  return (
    <Select
      value={value || ALL}
      onValueChange={(choice) => onChange(choice === ALL ? '' : choice)}
    >
      <SelectTrigger
        aria-label={label}
        className="w-full font-medium data-[size=default]:h-[30px] data-[size=default]:rounded-[7px] sm:w-auto md:text-[13px]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        <SelectGroup>
          <SelectItem value={ALL}>{`${label} : ${all}`}</SelectItem>
          {map(options, (option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
