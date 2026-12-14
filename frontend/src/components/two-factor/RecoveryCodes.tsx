import { join, map } from 'lodash-es'
import { Check, Copy, Download } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface RecoveryCodesProps {
  codes: string[]
}

/** The only time the codes are readable: the API never sends them again. */
export function RecoveryCodes({ codes }: RecoveryCodesProps) {
  const [isCopied, setIsCopied] = useState(false)
  const text = join(codes, '\n')

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setIsCopied(true)
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 rounded-[10px] bg-zinc-100 p-3.5 font-mono text-sm tracking-[0.06em]">
        {map(codes, (code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={copy}>
          {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
          <span aria-live="polite">{isCopied ? 'Copié' : 'Copier'}</span>
        </Button>
        <Button asChild variant="outline" size="sm">
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`}
            download="nexora-codes-de-secours.txt"
          >
            <Download aria-hidden />
            Télécharger (.txt)
          </a>
        </Button>
      </div>
    </>
  )
}
