import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PASSWORD_MIN_LENGTH } from '@/schemas/password'

interface PasswordRuleProps {
  password: string
}

/** Says while typing whether the password is long enough. */
export function PasswordRule({ password }: PasswordRuleProps) {
  const isMet = password.length >= PASSWORD_MIN_LENGTH
  const Icon = isMet ? Check : X

  return (
    <p
      className={cn(
        'flex items-center gap-1.5 text-[13px] text-muted-foreground',
        isMet && 'text-secondary',
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {PASSWORD_MIN_LENGTH} caractères minimum
      <span className="sr-only">{isMet ? '(respecté)' : '(non respecté)'}</span>
    </p>
  )
}
