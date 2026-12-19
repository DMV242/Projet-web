import { type ReactNode, useState } from 'react'
import { useTwoFactorStore } from '@/api/generated'
import { ConfirmStep } from '@/components/two-factor/ConfirmStep'
import { PasswordStep } from '@/components/two-factor/PasswordStep'
import { RecoveryCodesStep } from '@/components/two-factor/RecoveryCodesStep'
import { ScanStep } from '@/components/two-factor/ScanStep'
import { SetupProgress } from '@/components/two-factor/SetupProgress'
import { useRefreshCurrentUser } from '@/session/useRefreshCurrentUser'

const steps = { scan: 1, confirm: 2, recoveryCodes: 3 } as const

interface TwoFactorSetupProps {
  // The way out of the first step.
  cancel: ReactNode
  // Called once the user has kept the recovery codes.
  onFinish: () => void
}

/** Turns the second factor on: scan, first code, recovery codes. */
export function TwoFactorSetup({ cancel, onFinish }: TwoFactorSetupProps) {
  const refreshCurrentUser = useRefreshCurrentUser()
  // Each call replaces the secret: this one is kept on screen until the end, then forgotten.
  const { mutate, data: setup, error, isPending } = useTwoFactorStore()
  const [hasScanned, setHasScanned] = useState(false)
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>()

  if (!setup) {
    return (
      <div className="flex flex-col gap-4">
        <SetupProgress current={steps.scan} />
        <PasswordStep
          cancel={cancel}
          error={error}
          isPending={isPending}
          onSubmit={(data) => mutate({ data })}
        />
      </div>
    )
  }

  if (recoveryCodes) {
    return (
      <div className="flex flex-col gap-4">
        <SetupProgress current={steps.recoveryCodes} />
        <RecoveryCodesStep codes={recoveryCodes} onFinish={onFinish} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SetupProgress current={hasScanned ? steps.confirm : steps.scan} />
      {hasScanned ? (
        <ConfirmStep
          onBack={() => setHasScanned(false)}
          onConfirmed={(codes) => {
            setRecoveryCodes(codes)
            refreshCurrentUser()
          }}
        />
      ) : (
        <ScanStep
          setup={setup}
          cancel={cancel}
          onScanned={() => setHasScanned(true)}
        />
      )}
    </div>
  )
}
