import { CircleAlert, Sparkle } from 'lucide-react'
import type { Exchange } from '@/api/mocks/conversation'
import { AnswerSearching } from '@/components/chat/AnswerSearching'
import { AnswerSources } from '@/components/chat/AnswerSources'
import { AnswerText } from '@/components/chat/AnswerText'
import { CopyAnswerButton } from '@/components/chat/CopyAnswerButton'
import { stopAnswer } from '@/components/chat/useAsk'
import { FormAlert } from '@/components/FormAlert'
import { Button } from '@/components/ui/button'
import { toPlainText } from '@/lib/answerText'
import { isRunning } from '@/lib/exchange'

interface ExchangeItemProps {
  exchange: Exchange
}

/** A question on the right, then the answer of the assistant. */
export function ExchangeItem({ exchange }: ExchangeItemProps) {
  const { id, question, answer, sources, status } = exchange

  return (
    <li className="flex flex-col gap-5">
      <p className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-zinc-900 px-[15px] py-[11px] text-sm text-white leading-[1.55] sm:max-w-3/4">
        <span className="sr-only">Votre question : </span>
        {question}
      </p>
      <div className="flex gap-3">
        <span
          aria-hidden
          className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-zinc-900 text-orange-300"
        >
          <Sparkle className="size-3.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3 pt-0.5">
          {status === 'searching' && <AnswerSearching />}
          {answer && <AnswerText exchangeId={id} answer={answer} />}
          {sources.length > 0 && (
            <AnswerSources exchangeId={id} sources={sources} />
          )}
          {status === 'stopped' && (
            <p className="text-[13px] text-muted-foreground">
              Réponse arrêtée.
            </p>
          )}
          {status === 'failed' && (
            <FormAlert
              variant="destructive"
              icon={CircleAlert}
              title="L’assistant n’a pas pu répondre."
            >
              Reposez votre question dans un instant.
            </FormAlert>
          )}
          {isRunning(exchange) ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => stopAnswer(id)}
              className="self-start"
            >
              Arrêter
            </Button>
          ) : (
            answer && <CopyAnswerButton answer={answer} />
          )}
          {/* Read once, at the end: the text above changes at every word. */}
          <p role="status" className="sr-only">
            {status === 'searching' && 'Recherche en cours.'}
            {status === 'done' && `Réponse : ${toPlainText(answer)}`}
          </p>
        </div>
      </div>
    </li>
  )
}
