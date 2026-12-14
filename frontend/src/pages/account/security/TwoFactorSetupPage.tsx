import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { TwoFactorSetup } from '@/components/two-factor/TwoFactorSetup'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

export function TwoFactorSetupPage() {
  const navigate = useNavigate()
  const user = useCurrentUser()
  // Read once: it turns on during the setup, before the recovery codes are shown.
  const [isAlreadyOn] = useState(user.two_factor_enabled_at !== null)

  if (isAlreadyOn) {
    return <Navigate to={paths.security} replace />
  }

  return (
    <section className="w-full max-w-[600px] rounded-[18px] border bg-card p-6 shadow-xs">
      <title>Activer la double authentification · Nexora</title>
      <TwoFactorSetup
        cancel={
          <Button asChild variant="outline">
            <Link to={paths.security}>Annuler</Link>
          </Button>
        }
        onFinish={() => navigate(paths.security)}
      />
    </section>
  )
}
