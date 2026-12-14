import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { map, range } from 'lodash-es'
import type { ComponentProps } from 'react'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { OTP_LENGTH } from '@/schemas/twoFactor'

interface OtpInputProps
  extends Pick<
    ComponentProps<typeof InputOTP>,
    'name' | 'value' | 'onChange' | 'onBlur' | 'disabled' | 'ref'
  > {
  invalid: boolean
}

/** Code shown by the authenticator app. */
export function OtpInput({ invalid, ...props }: OtpInputProps) {
  return (
    <InputOTP
      aria-label={`Code à ${OTP_LENGTH} chiffres`}
      maxLength={OTP_LENGTH}
      pattern={REGEXP_ONLY_DIGITS}
      autoFocus
      autoComplete="one-time-code"
      aria-invalid={invalid}
      {...props}
    >
      <InputOTPGroup>
        {map(range(OTP_LENGTH), (index) => (
          <InputOTPSlot key={index} index={index} aria-invalid={invalid} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  )
}
