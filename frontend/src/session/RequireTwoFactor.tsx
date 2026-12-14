import { useState } from 'react'
import { Outlet } from 'react-router'
import { ImposedTwoFactorSetup } from '@/components/two-factor/ImposedTwoFactorSetup'
import { useCurrentUser } from '@/session/useCurrentUser'
import { useRefreshCurrentUser } from '@/session/useRefreshCurrentUser'

/** Blocks the application until the second factor imposed by the organization is on. */
export function RequireTwoFactor() {
  const user = useCurrentUser()
  const refreshCurrentUser = useRefreshCurrentUser()
  const { organization } = user
  const isMissing =
    organization?.require_two_factor === true && !user.two_factor_enabled_at
  // Stays true after the first code, until the recovery codes are kept.
  const [isSettingUp, setIsSettingUp] = useState(isMissing)

  if (isMissing && !isSettingUp) {
    setIsSettingUp(true)
  }

  if (organization && isSettingUp) {
    return (
      <ImposedTwoFactorSetup
        organizationName={organization.name}
        onFinish={async () => {
          await refreshCurrentUser()
          setIsSettingUp(false)
        }}
      />
    )
  }

  return <Outlet context={user} />
}
