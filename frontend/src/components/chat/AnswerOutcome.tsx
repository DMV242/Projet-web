import { CircleAlert, RefreshCw, SearchX, Upload } from 'lucide-react'
import { Link } from 'react-router'
import type { Exchange } from '@/api/mocks/conversation'
import { FormAlert } from '@/components/FormAlert'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

interface AnswerOutcomeProps {
  status: Exchange['status']
  // Missing while another answer is being written.
  onRetry?: () => void
}

/** Why there is no answer, or only a part of it, and what to do next. */
export function AnswerOutcome({ status, onRetry }: AnswerOutcomeProps) {
  const user = useCurrentUser()

  if (status === 'stopped') {
    return <p className="text-[13px] text-muted-foreground">Réponse arrêtée.</p>
  }

  if (status === 'not_found') {
    return (
      <>
        <FormAlert
          variant="warning"
          icon={SearchX}
          title="Rien trouvé dans vos documents."
        >
          Aucun document auquel vous avez accès n’en parle. Je préfère ne pas
          inventer de réponse. Aucun crédit n’a été débité.
        </FormAlert>
        {user.permissions.includes('documents.write') && (
          <Button asChild variant="outline" size="sm" className="self-start">
            <Link to={paths.documents}>
              <Upload aria-hidden />
              Ajouter un document
            </Link>
          </Button>
        )}
      </>
    )
  }

  if (status !== 'failed' && status !== 'no_credits') {
    return null
  }

  return (
    <>
      {status === 'failed' ? (
        <FormAlert
          variant="destructive"
          icon={CircleAlert}
          title="L’assistant n’a pas pu répondre."
        >
          Le service d’IA ne répond pas pour le moment. Votre question est
          conservée et aucun crédit n’a été débité.
        </FormAlert>
      ) : (
        <p className="text-[13px] text-muted-foreground">
          Question conservée : il n’y avait plus de crédits pour y répondre.
        </p>
      )}
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="self-start"
        >
          <RefreshCw aria-hidden />
          Réessayer
        </Button>
      )}
    </>
  )
}
