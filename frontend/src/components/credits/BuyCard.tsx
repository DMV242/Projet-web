import { find, map } from 'lodash-es'
import { CircleAlert, Info } from 'lucide-react'
import { useState } from 'react'
import { ApiError } from '@/api/error'
import { packs } from '@/api/mocks/packs'
import { useBuyPack } from '@/api/mocks/useCredits'
import { PackChoice } from '@/components/credits/PackChoice'
import { PurchaseDone } from '@/components/credits/PurchaseDone'
import { FormAlert } from '@/components/FormAlert'
import { LoadingButton } from '@/components/LoadingButton'
import { RequestAlert } from '@/components/RequestAlert'
import { RadioGroup } from '@/components/ui/radio-group'
import { formatEuros } from '@/lib/formatEuros'

const defaultPack = find(packs, 'isPopular') ?? packs[0]

export function BuyCard() {
  const [pack, setPack] = useState(defaultPack)
  const { buy, data, error, isPending, reset } = useBuyPack()
  const isRefused =
    error instanceof ApiError && error.code === 'payment_refused'

  const choose = (value: string) => {
    setPack(find(packs, ({ credits }) => String(credits) === value) ?? pack)
    // The message was about the previous choice.
    reset()
  }

  return (
    <section
      aria-labelledby="buy-title"
      // On a phone, the menu leads here: it comes before the chart.
      className="flex min-w-0 flex-[2_1_320px] flex-col gap-3.5 rounded-[14px] border bg-card p-[18px] shadow-xs max-md:order-first"
    >
      <div>
        <h2 id="buy-title" className="font-semibold text-[15px]">
          Acheter des crédits
        </h2>
        <p className="text-[13px] text-muted-foreground">
          Ils s’ajoutent au solde de l’entreprise, sans date limite.
        </p>
      </div>
      <RadioGroup
        aria-labelledby="buy-title"
        value={String(pack.credits)}
        disabled={isPending}
        onValueChange={choose}
      >
        {map(packs, (choice) => (
          <PackChoice key={choice.credits} pack={choice} />
        ))}
      </RadioGroup>
      <p className="flex gap-2.5 rounded-xl border bg-zinc-50 px-3.5 py-3 text-[13px] text-zinc-700 leading-normal">
        <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        Paiement simulé pour la démonstration : aucun moyen de paiement n’est
        demandé ni débité.
      </p>
      {isRefused ? (
        <FormAlert
          variant="destructive"
          icon={CircleAlert}
          title="Paiement refusé."
        >
          Votre solde n’a pas changé. Réessayez ou choisissez un autre pack.
        </FormAlert>
      ) : (
        <RequestAlert error={error} />
      )}
      {data ? (
        <PurchaseDone purchase={data} onRestart={reset} />
      ) : (
        <LoadingButton isPending={isPending} onClick={() => buy(pack)}>
          {`Payer ${formatEuros(pack.amount)} (simulation)`}
        </LoadingButton>
      )}
    </section>
  )
}
