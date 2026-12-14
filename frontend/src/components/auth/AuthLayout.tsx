import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandPanel } from '@/components/auth/BrandPanel'
import { IconTile } from '@/components/IconTile'

interface AuthLayoutProps {
  title: string
  description?: ReactNode
  icon?: LucideIcon
  children: ReactNode
}

export function AuthLayout({
  title,
  description,
  icon,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-card lg:flex-row">
      <title>{`${title} · Nexora`}</title>
      <BrandPanel />
      <main className="flex flex-1 items-start justify-center px-6 py-10 lg:flex-[1_1_460px] lg:items-center lg:px-8">
        <div className="flex w-full max-w-[380px] flex-col gap-4 *:animate-arrive">
          {icon && <IconTile icon={icon} />}
          <div>
            <h1 className="font-semibold text-2xl tracking-[-0.025em]">
              {title}
            </h1>
            {description && (
              <p className="mt-1.5 text-muted-foreground text-sm leading-normal">
                {description}
              </p>
            )}
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
