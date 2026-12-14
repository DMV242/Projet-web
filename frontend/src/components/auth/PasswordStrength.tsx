import { filter, map, range } from 'lodash-es'
import { cn } from '@/lib/utils'
import { PASSWORD_MIN_LENGTH } from '@/schemas/password'

const CHECKS = [
  (password: string) => password.length >= PASSWORD_MIN_LENGTH,
  (password: string) => /\p{Lu}/u.test(password),
  (password: string) => /\d/.test(password),
  (password: string) => /[^\p{L}\d]/u.test(password),
]

interface PasswordStrengthProps {
  password: string
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const score = filter(CHECKS, (isMet) => isMet(password)).length

  return (
    <div className="grid grid-cols-4 gap-1">
      <span className="sr-only">
        {`Force du mot de passe : ${score} sur ${CHECKS.length}`}
      </span>
      {map(range(CHECKS.length), (step) => (
        <div
          key={step}
          className={cn(
            'h-1 rounded-[2px] transition-colors',
            step < score ? 'bg-secondary' : 'bg-border',
          )}
        />
      ))}
    </div>
  )
}
