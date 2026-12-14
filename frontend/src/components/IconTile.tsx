import type { LucideIcon } from 'lucide-react'

interface IconTileProps {
  icon: LucideIcon
}

export function IconTile({ icon: Icon }: IconTileProps) {
  return (
    <div className="flex size-12 items-center justify-center rounded-xl border border-orange-200 bg-brand-soft text-primary">
      <Icon className="size-[22px]" aria-hidden />
    </div>
  )
}
