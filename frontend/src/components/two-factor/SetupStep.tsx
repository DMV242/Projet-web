import type { ReactNode } from 'react'

interface SetupStepProps {
  title: string
  description: string
  // Buttons at the bottom: the way back, then the way forward.
  actions: ReactNode
  children: ReactNode
}

export function SetupStep({
  title,
  description,
  actions,
  children,
}: SetupStepProps) {
  return (
    <>
      <h2 className="font-semibold text-lg tracking-[-0.01em]">{title}</h2>
      <p className="text-muted-foreground text-sm leading-normal">
        {description}
      </p>
      {children}
      <div className="flex justify-between gap-2 border-zinc-100 border-t pt-3.5">
        {actions}
      </div>
    </>
  )
}
