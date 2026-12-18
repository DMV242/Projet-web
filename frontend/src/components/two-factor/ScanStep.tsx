import { chunk, join, map } from 'lodash-es'
import { QRCodeSVG } from 'qrcode.react'
import type { ReactNode } from 'react'
import type { TwoFactorStore200 } from '@/api/generated/schemas'
import { SetupStep } from '@/components/two-factor/SetupStep'
import { Button } from '@/components/ui/button'

const QR_CODE_SIZE = 150
const KEY_GROUP_LENGTH = 4

const groupKey = (secret: string) =>
  join(
    map(chunk(secret, KEY_GROUP_LENGTH), (letters) => join(letters, '')),
    ' ',
  )

interface ScanStepProps {
  setup: TwoFactorStore200
  cancel: ReactNode
  onScanned: () => void
}

export function ScanStep({ setup, cancel, onScanned }: ScanStepProps) {
  return (
    <SetupStep
      title="Scannez ce QR code"
      description="Ouvrez une application d’authentification (Google Authenticator, Microsoft Authenticator, Aegis…) et scannez le code."
      actions={
        <>
          {cancel}
          <Button onClick={onScanned}>Continuer</Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-[18px]">
        <div className="shrink-0 rounded-xl border bg-white p-2.5">
          <QRCodeSVG
            value={setup.uri}
            size={QR_CODE_SIZE}
            fgColor="#18181B"
            title="QR code de configuration"
          />
        </div>
        <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
          <p className="text-[13px] text-muted-foreground">
            Impossible de scanner ? Saisissez cette clé :
          </p>
          <code className="min-h-[38px] rounded-lg bg-zinc-100 px-3 py-[9px] text-sm tracking-[0.08em]">
            {groupKey(setup.secret)}
          </code>
        </div>
      </div>
    </SetupStep>
  )
}
