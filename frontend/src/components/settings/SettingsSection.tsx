import type { ReactNode } from 'react'

interface SettingsSectionProps {
  title: string
  children: ReactNode
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <section className="flex flex-col gap-3.5 rounded-[14px] border bg-card p-[18px] shadow-xs">
      <h2 className="font-semibold text-[15px] tracking-[-0.01em]">{title}</h2>
      {children}
    </section>
  )
}
