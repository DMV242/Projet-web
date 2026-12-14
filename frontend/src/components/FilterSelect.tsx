import { map } from 'lodash-es'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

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
    <div className="w-full sm:w-auto">
      <NativeSelect
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[30px] rounded-[7px] font-medium md:text-[13px]"
      >
        <NativeSelectOption value="">{`${label} : ${all}`}</NativeSelectOption>
        {map(options, (option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}
