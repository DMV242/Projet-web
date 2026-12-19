import { PageHeader } from '@/components/PageHeader'
import { SettingsForm } from '@/components/settings/SettingsForm'
import { useCurrentUser } from '@/session/useCurrentUser'

export function SettingsPage() {
  const { organization } = useCurrentUser()

  return (
    <>
      <title>Paramètres · Nexora</title>
      <PageHeader
        title="Paramètres de l’entreprise"
        description="Visibles et modifiables par les admins d’entreprise"
      />
      {organization && <SettingsForm organization={organization} />}
    </>
  )
}
