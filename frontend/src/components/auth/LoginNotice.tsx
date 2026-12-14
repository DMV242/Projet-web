import { Check } from 'lucide-react'
import { z } from 'zod'
import { FormAlert } from '@/components/FormAlert'

const stateSchema = z.object({
  notice: z.enum(['account_created', 'email_verified', 'password_changed']),
})

const notices = {
  account_created: 'Bienvenue dans l’équipe.',
  email_verified: 'Adresse validée.',
  password_changed: 'Mot de passe enregistré.',
} as const

interface LoginNoticeProps {
  // State of the location, set by the page that leads to the login.
  state: unknown
}

export function LoginNotice({ state }: LoginNoticeProps) {
  const { data } = stateSchema.safeParse(state)

  return data ? (
    <FormAlert variant="success" icon={Check} title={notices[data.notice]}>
      Vous pouvez vous connecter.
    </FormAlert>
  ) : null
}
