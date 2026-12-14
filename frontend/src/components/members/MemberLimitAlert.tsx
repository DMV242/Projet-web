import { CircleAlert } from 'lucide-react'
import { FormAlert } from '@/components/FormAlert'
import type { MemberLimit } from '@/lib/memberLimit'

const messages: Record<MemberLimit, { title: string; text: string }> = {
  last_admin: {
    title: 'Action impossible.',
    text: 'C’est le dernier admin actif de l’entreprise : nommez d’abord un autre admin avant de changer son rôle ou de désactiver ce compte.',
  },
  own_account: {
    title: 'C’est votre compte.',
    text: 'Seul un autre admin peut le désactiver ou le supprimer.',
  },
  admin_only: {
    title: 'Compte d’un admin.',
    text: 'Seul un admin d’entreprise peut le modifier.',
  },
}

interface MemberLimitAlertProps {
  limit: MemberLimit
}

export function MemberLimitAlert({ limit }: MemberLimitAlertProps) {
  const { title, text } = messages[limit]

  return (
    <FormAlert variant="warning" icon={CircleAlert} title={title}>
      {text}
    </FormAlert>
  )
}
