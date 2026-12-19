import { z } from 'zod'
import { emailSchema } from './profile.ts'

export const invitationSchema = z.object({
  email: emailSchema,
  role: z.enum(['member', 'org_admin']),
})

export type InvitationValues = z.infer<typeof invitationSchema>
