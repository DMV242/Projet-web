import { Shield } from 'lucide-react'
import { FormAlert } from '@/components/FormAlert'
import { LoadingButton } from '@/components/LoadingButton'
import { Logo } from '@/components/Logo'
import { TwoFactorSetup } from '@/components/two-factor/TwoFactorSetup'
import { useLogoutAndLeave } from '@/session/useLogoutAndLeave'

const BACKGROUND =
  'bg-[radial-gradient(600px_420px_at_18%_18%,rgba(249,115,22,0.35),transparent_70%),radial-gradient(560px_420px_at_85%_80%,rgba(20,184,166,0.3),transparent_70%)]'

interface ImposedTwoFactorSetupProps {
  organizationName: string
  onFinish: () => void
}

/** Full screen without menu: the only way out is the setup or the logout. */
export function ImposedTwoFactorSetup({
  organizationName,
  onFinish,
}: ImposedTwoFactorSetupProps) {
  const { logout, isPending } = useLogoutAndLeave()

  return (
    <main
      className={`flex min-h-svh flex-col items-center justify-center gap-6 px-5 py-12 ${BACKGROUND}`}
    >
      <title>Sécurisez votre compte · Nexora</title>
      <div className="flex items-center gap-2.5">
        <Logo className="size-[30px]" />
        <span className="font-semibold text-[19px] tracking-[-0.03em]">
          Nexora
        </span>
      </div>
      <div className="text-center">
        <h1 className="font-semibold text-2xl tracking-[-0.025em]">
          Sécurisez votre compte
        </h1>
        <p className="mt-1.5 text-muted-foreground text-sm">
          Étape requise avant d’accéder à Nexora
        </p>
      </div>
      <section className="flex w-full max-w-[600px] flex-col gap-4 rounded-[18px] border border-white/65 bg-white/60 p-6 shadow-xs backdrop-blur-xl backdrop-saturate-180">
        <FormAlert variant="warning" icon={Shield} title="Obligatoire.">
          {`${organizationName} impose la double authentification. Configurez-la pour accéder à Nexora.`}
        </FormAlert>
        <TwoFactorSetup
          cancel={
            <LoadingButton
              variant="outline"
              isPending={isPending}
              onClick={logout}
            >
              Se déconnecter
            </LoadingButton>
          }
          onFinish={onFinish}
        />
      </section>
    </main>
  )
}
