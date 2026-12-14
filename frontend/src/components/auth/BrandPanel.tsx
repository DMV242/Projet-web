import { FileText } from 'lucide-react'
import { Logo } from '@/components/Logo'

const BACKGROUND =
  'bg-[radial-gradient(520px_420px_at_15%_20%,rgba(249,115,22,0.55),transparent_70%),radial-gradient(480px_400px_at_85%_85%,rgba(20,184,166,0.45),transparent_70%),linear-gradient(160deg,#27272A,#18181B_55%,#1C1917)]'

// Left side of every access screen. Small screens keep only the logo.
export function BrandPanel() {
  return (
    <aside
      className={`m-3 flex flex-col justify-between gap-7 rounded-3xl p-5 text-white lg:flex-[1_1_440px] lg:p-10 ${BACKGROUND}`}
    >
      <div className="flex items-center gap-2.5">
        <Logo className="size-[34px]" />
        <span className="font-semibold text-[21px] tracking-[-0.03em]">
          Nexora
        </span>
      </div>

      <div className="hidden flex-col gap-[18px] lg:flex">
        <div className="max-w-[380px] self-start rounded-2xl border border-white/22 bg-white/12 px-[18px] py-4 shadow-[0_20px_50px_rgba(0,0,0,0.25)] backdrop-blur-xl backdrop-saturate-180">
          <p className="text-xs text-zinc-200">Question de Bruno</p>
          <p className="mt-1 font-medium text-[15px]">
            À quelle température régler la chambre froide ?
          </p>
          <p className="mt-3 rounded-xl bg-white/14 px-3 py-2.5 text-sm leading-normal">
            Entre <strong>0 °C et +3 °C</strong>, relevé matin et soir.
          </p>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-zinc-200">
            <FileText className="size-[13px] text-orange-300" aria-hidden />
            Procedure_hygiene_2026.pdf · p. 4
          </p>
        </div>
        <p className="max-w-[480px] font-semibold text-[38px] leading-[1.1] tracking-[-0.035em]">
          Les réponses sont déjà dans vos documents.
        </p>
        <p className="max-w-[440px] text-base text-zinc-300 leading-[1.55]">
          Nexora répond en citant la page exacte. Vos fichiers restent dans
          l’espace privé de votre entreprise.
        </p>
      </div>

      <p className="hidden text-xs text-zinc-400 lg:block">
        Hébergé en France · Connexion chiffrée
      </p>
    </aside>
  )
}
