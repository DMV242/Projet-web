import { z } from 'zod'

export const OTP_LENGTH = 6

export const twoFactorCodeSchema = z.object({
  code: z.string().length(OTP_LENGTH, `Entrez les ${OTP_LENGTH} chiffres.`),
})

export const recoveryCodeSchema = z.object({
  recovery_code: z.string().trim().min(1, 'Entrez un code de secours.'),
})

export type TwoFactorCodeValues = z.infer<typeof twoFactorCodeSchema>
export type RecoveryCodeValues = z.infer<typeof recoveryCodeSchema>
