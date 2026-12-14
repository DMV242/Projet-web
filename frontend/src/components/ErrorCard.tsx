import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

interface ErrorCardProps {
  code: number
  symbol: ReactNode
  title: string
  description: string
  // The way out, usually a button.
  children: ReactNode
}

export function ErrorCard({
  code,
  symbol,
  title,
  description,
  children,
}: ErrorCardProps) {
  return (
    <div className="flex justify-center py-15">
      <title>{`${title} · Nexora`}</title>
      <div className="flex w-full max-w-[534px] flex-col items-center gap-3 rounded-xl border bg-card px-9 py-10 text-center shadow-xs">
        <div className="flex size-[72px] items-center justify-center rounded-[20px] border border-orange-200 bg-brand-soft text-primary">
          {symbol}
        </div>
        <Badge variant="warning">Erreur {code}</Badge>
        <h1 className="font-semibold text-2xl tracking-[-0.025em]">{title}</h1>
        <p className="max-w-[360px] text-muted-foreground text-sm leading-normal">
          {description}
        </p>
        <div className="mt-1.5">{children}</div>
      </div>
    </div>
  )
}
