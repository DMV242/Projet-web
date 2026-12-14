import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect width="32" height="32" rx="8" fill="#18181B" />
      <path
        fill="#F97316"
        d="M8 8h4.4v16H8zM19.6 8H24v16h-4.4zM8 8h4.4L24 19.6V24h-4.4L8 12.4z"
      />
      <rect
        x="13.5"
        y="13.5"
        width="4.6"
        height="4.6"
        rx="1.2"
        fill="#14B8A6"
      />
    </svg>
  )
}
