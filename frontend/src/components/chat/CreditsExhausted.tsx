import { Link } from 'react-router'
import { DARK_BACKGROUND } from '@/components/layout/background'
import { Button } from '@/components/ui/button'
import { paths } from '@/paths'
import { useCurrentUser } from '@/session/useCurrentUser'

/** Says who can buy credits, above the question field. */
export function CreditsExhausted() {
  const user = useCurrentUser()
  const canBuy = user.permissions.includes('billing.write')

  return (
    <div
      role="status"
      className={`mb-3 flex animate-arrive flex-col items-start gap-2 rounded-xl p-[18px] text-white ${DARK_BACKGROUND}`}
    >
      <p className="font-semibold text-[15px]">Vos crédits sont épuisés</p>
      <p className="text-[13px] text-zinc-300 leading-normal">
        {canBuy
          ? 'Achetez des crédits pour poser de nouvelles questions.'
          : 'Demandez à un admin de votre entreprise d’en acheter pour poser de nouvelles questions.'}
      </p>
      {canBuy && (
        <Button
          asChild
          size="sm"
          className="mt-1 border-white/25 bg-white/15 shadow-none hover:bg-white/25"
        >
          <Link to={paths.credits}>Acheter des crédits</Link>
        </Button>
      )}
    </div>
  )
}
