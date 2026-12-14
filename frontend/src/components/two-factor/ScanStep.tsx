import { chunk, join, map } from 'lodash-es'
import { QRCodeSVG } from 'qrcode.react'
import type { ReactNode } from 'react'
import type { TwoFactorStore200 } from '@/api/generated/schemas'
import { RequestAlert } from '@/components/RequestAlert'
import { SetupStep } from '@/components/two-factor/SetupStep'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const QR_CODE_SIZE = 150
const KEY_GROUP_LENGTH = 4

const groupKey = (secret: string) =>
  join(
    map(chunk(secret, KEY_GROUP_LENGTH), (letters) => join(letters, '')),
    ' ',
  )

interface ScanStepProps {
  // Undefined while the API prepares it.
  setup?: TwoFactorStore200
  error: Error | null
  cancel: ReactNode
  onScanned: () => void
}

export function ScanStep({ setup, error, cancel, onScanned }: ScanStepProps) {
  return (
    <SetupStep
      title="Scannez ce QR code"
      description="Ouvrez une application d’authentification (Google Authenticator, Microsoft Authenticator, Aegis…) et scannez le code."
      actions={
        <>
          {cancel}
          <Button disabled={!setup} onClick={onScanned}>
            Continuer
          </Button>
        </>
      }
    >
      <RequestAlert error={error} />
      <div className="flex flex-wrap items-center gap-[18px]">
        <div className="shrink-0 rounded-xl border bg-white p-2.5">
          {setup ? (
            <QRCodeSVG
              value={setup.uri}
              size={QR_CODE_SIZE}
              fgColor="#18181B"
              title="QR code de configuration"
            />
          ) : (
            <Skeleton className="size-[150px]" />
          )}
        </div>
        <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">
          <p className="text-[13px] text-muted-foreground">
            Impossible de scanner ? Saisissez cette clé :
          </p>
          <code className="min-h-[38px] rounded-lg bg-zinc-100 px-3 py-[9px] text-sm tracking-[0.08em]">
            {setup
              ? groupKey(setup.secret)
              : !error && <Skeleton className="h-5" />}
          </code>
        </div>
      </div>
    </SetupStep>
  )
}
