import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toPlainText } from '@/lib/answerText'

const CONFIRMATION_TIME = 2000

interface CopyAnswerButtonProps {
  answer: string
}

export function CopyAnswerButton({ answer }: CopyAnswerButtonProps) {
  const [label, setLabel] = useState('Copier')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(answer))
      setLabel('Copié')
    } catch {
      // The browser can refuse the access to the clipboard.
      setLabel('Copie impossible')
    }
    setTimeout(() => setLabel('Copier'), CONFIRMATION_TIME)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={copy}
      className="-ml-2.5 self-start text-muted-foreground"
    >
      {label === 'Copié' ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{label}</span>
    </Button>
  )
}
