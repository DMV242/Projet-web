import { Check, Mail } from 'lucide-react'
import { useLocation } from 'react-router'
import { z } from 'zod'
import { FormAlert } from '@/components/FormAlert'

// Set by the page that opens the link of the email.
const stateSchema = z.object({ notice: z.literal('email_verified') })

interface ProfileNoticeProps {
  // Result of the last save.
  saved?: { pendingEmail?: string }
}

export function ProfileNotice({ saved }: ProfileNoticeProps) {
  const isEmailVerified = stateSchema.safeParse(useLocation().state).success

  if (saved?.pendingEmail) {
    return (
      <FormAlert variant="success" icon={Mail} title="Lien envoyé.">
        {`Ouvrez l’e-mail reçu à ${saved.pendingEmail}. D’ici là, votre adresse actuelle reste valable.`}
      </FormAlert>
    )
  }

  if (saved) {
    return (
      <FormAlert variant="success" icon={Check} title="Profil enregistré.">
        Vos informations sont à jour.
      </FormAlert>
    )
  }

  return isEmailVerified ? (
    <FormAlert variant="success" icon={Check} title="Adresse validée.">
      Utilisez-la pour vos prochaines connexions.
    </FormAlert>
  ) : null
}
