import { useState } from 'react'
import { RecoveryCodes } from '@/components/two-factor/RecoveryCodes'
import { SetupStep } from '@/components/two-factor/SetupStep'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

interface RecoveryCodesStepProps {
  codes: string[]
  onFinish: () => void
}

// No way back: the second factor is already on.
export function RecoveryCodesStep({ codes, onFinish }: RecoveryCodesStepProps) {
  const [isSaved, setIsSaved] = useState(false)

  return (
    <SetupStep
      title="Gardez vos codes de secours"
      description="Chaque code ne sert qu’une fois, si vous perdez votre téléphone. Ils ne seront plus affichés."
      actions={
        <Button className="ml-auto" disabled={!isSaved} onClick={onFinish}>
          Terminer
        </Button>
      }
    >
      <RecoveryCodes codes={codes} />
      <Label className="font-normal">
        <Checkbox
          checked={isSaved}
          onCheckedChange={(checked) => setIsSaved(checked === true)}
        />
        J’ai enregistré mes codes de secours
      </Label>
    </SetupStep>
  )
}
