import { Shield } from 'lucide-react'
import { Link } from 'react-router'
import { AccountCard } from '@/components/account/AccountCard'
import { DisableTwoFactorDialog } from '@/components/two-factor/DisableTwoFactorDialog'
import { RegenerateCodesDialog } from '@/components/two-factor/RegenerateCodesDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/formatDate'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

export function SecurityPage() {
  const { two_factor_enabled_at: enabledAt } = useCurrentUser()

  return (
    <AccountCard
      title="Double authentification"
      badge={
        enabledAt ? (
          <Badge variant="success">Activée</Badge>
        ) : (
          <Badge variant="muted">Désactivée</Badge>
        )
      }
      description={
        enabledAt
          ? `Application d’authentification · activée le ${formatDate(enabledAt)}`
          : 'Un code de votre téléphone vous est demandé à chaque connexion.'
      }
      className="max-w-[682px] p-5"
    >
      <title>Sécurité · Nexora</title>
      {enabledAt ? (
        <div className="flex flex-wrap gap-2">
          <DisableTwoFactorDialog />
          <RegenerateCodesDialog />
        </div>
      ) : (
        <Button asChild className="self-start">
          <Link to={paths.twoFactorSetup}>
            <Shield aria-hidden />
            Activer
          </Link>
        </Button>
      )}
    </AccountCard>
  )
}
