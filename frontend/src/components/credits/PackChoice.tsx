import { useId } from 'react'
import type { Pack } from '@/api/mocks/packs'
import { Label } from '@/components/ui/label'
import { RadioGroupItem } from '@/components/ui/radio-group'
import { formatEuros } from '@/lib/formatEuros'
import { formatNumber } from '@/lib/formatNumber'

interface PackChoiceProps {
  pack: Pack
}

/** One pack of a RadioGroup. The whole card selects it. */
export function PackChoice({
  pack: { credits, amount, isPopular },
}: PackChoiceProps) {
  const id = useId()

  return (
    <Label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 font-normal transition-[color,background-color,border-color,box-shadow,scale] hover:border-zinc-300 hover:shadow-xs active:scale-[0.99] has-data-[state=checked]:border-brand has-data-[state=checked]:bg-orange-50/40 has-data-[state=checked]:ring-3 has-data-[state=checked]:ring-orange-100"
    >
      <RadioGroupItem id={id} value={String(credits)} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-sm">
          {formatNumber(credits)} crédits
        </span>
        <span className="mt-1 block text-muted-foreground text-xs">
          {formatEuros(amount / credits)} le crédit
          {isPopular && ' · le plus choisi'}
        </span>
      </span>
      <span className="whitespace-nowrap font-semibold text-sm">
        {formatEuros(amount)}
      </span>
    </Label>
  )
}
