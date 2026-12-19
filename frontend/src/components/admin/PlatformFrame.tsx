import type { ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { PageTab } from '@/components/PageTab'
import { paths } from '@/paths'

interface PlatformFrameProps {
  children: ReactNode
}

/** Title, tabs and card shared by the organizations and their accounts. */
export function PlatformFrame({ children }: PlatformFrameProps) {
  return (
    <>
      <PageHeader
        title="Entreprises"
        description="Accès des entreprises et de leurs utilisateurs. Leurs documents restent privés."
      />
      <section
        data-slot="page-frame"
        className="rounded-[14px] border bg-card px-4 pt-3.5 pb-1.5 shadow-xs"
      >
        <nav
          aria-label="Entreprises et utilisateurs"
          className="mb-2 inline-flex gap-0.5 rounded-[10px] bg-zinc-100 p-[3px]"
        >
          <PageTab to={paths.organizations}>Entreprises</PageTab>
          <PageTab to={paths.users}>Utilisateurs</PageTab>
        </nav>
        {children}
      </section>
    </>
  )
}
