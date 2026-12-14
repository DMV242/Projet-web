import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'

const variants = {
  // In lists, next to many others.
  soft: 'bg-orange-100 text-orange-800',
  // The person the screen is about.
  strong: 'bg-linear-135 from-orange-300 to-brand text-white',
}

interface InitialsAvatarProps {
  name: string
  variant?: keyof typeof variants
  className?: string
}

/** Round picture of a person. An organization has a square one: InitialsTile. */
export function InitialsAvatar({
  name,
  variant = 'soft',
  className,
}: InitialsAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-[30px] shrink-0 items-center justify-center rounded-full font-semibold text-[11px]',
        variants[variant],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
