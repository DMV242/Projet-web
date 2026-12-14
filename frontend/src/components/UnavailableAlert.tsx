import { CloudOff } from 'lucide-react'
import { FormAlert } from '@/components/FormAlert'

export function UnavailableAlert() {
  return (
    <FormAlert
      variant="destructive"
      icon={CloudOff}
      title="Service indisponible."
    >
      Réessayez dans quelques instants.
    </FormAlert>
  )
}
