export interface AccountState {
  is_active: boolean
  email_verified: boolean
}

export type MemberStatus = 'active' | 'unverified' | 'disabled'

export const memberStatusLabels: Record<MemberStatus, string> = {
  active: 'Actif',
  unverified: 'E-mail non validé',
  disabled: 'Désactivé',
}

/** A disabled account stays shown as disabled, even without a verified address. */
export function getMemberStatus({
  is_active,
  email_verified,
}: AccountState): MemberStatus {
  if (!is_active) {
    return 'disabled'
  }

  return email_verified ? 'active' : 'unverified'
}
